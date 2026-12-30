import 'dart:async';
import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import 'rules.dart';

class Store extends ChangeNotifier {
  Store(this.prefs) {
    db = _read('db') ?? emptyData();
    base = _read('base');
    at = prefs.getString('at');
    sub = _read('sub');
    Timer.periodic(const Duration(seconds: 4), (_) => sync());
    Timer.periodic(const Duration(minutes: 10), (_) => checkSubscription());
  }
  final SharedPreferences prefs;
  SupabaseClient get sb => Supabase.instance.client;
  late Json db;
  Json? base, sub;
  String? at, error;
  int? teacher; // null = logged out, 0 = owner
  bool _busy = false;

  Json? _read(String k) => prefs.getString(k) == null
      ? null
      : jsonDecode(prefs.getString(k)!) as Json;
  Json _copy(Object o) => jsonDecode(jsonEncode(o)) as Json;
  Future<void> _persist() async {
    await prefs.setString('db', jsonEncode(db));
    if (base != null) await prefs.setString('base', jsonEncode(base));
    if (at != null) await prefs.setString('at', at!);
  }

  bool get signedIn => sb.auth.currentSession != null;
  bool get allowed => subscriptionOk(sub, DateTime.now());

  Future<String?> classSignIn(String email, String password) async {
    try {
      final r = await sb.auth.signInWithPassword(
        email: email.trim(),
        password: password,
      );
      if (prefs.getString('uid') != r.user!.id) {
        for (final k in ['db', 'base', 'at', 'sub']) {
          await prefs.remove(k);
        }
        db = emptyData();
        base = null;
        at = null;
        sub = null;
        await prefs.setString('uid', r.user!.id);
      }
      await checkSubscription();
      await sync();
      return null;
    } catch (_) {
      return 'Sign in failed. Check email, password and internet.';
    }
  }

  Future<void> checkSubscription() async {
    if (!signedIn) return;
    try {
      final r = await sb.rpc('my_subscription') as Map<String, dynamic>;
      sub = {...r, 'at': DateTime.now().millisecondsSinceEpoch};
      await prefs.setString('sub', jsonEncode(sub));
    } catch (_) {
      /* offline: keep the cached answer */
    }
    notifyListeners();
  }

  Future<void> sync() async {
    if (_busy || !signedIn) return;
    _busy = true;
    try {
      final uid = sb.auth.currentUser!.id;
      final head = await sb
          .from('app_state')
          .select('updated_at')
          .eq('owner', uid)
          .maybeSingle();
      if (head != null && head['updated_at'] != at) {
        final row = await sb
            .from('app_state')
            .select('data,updated_at')
            .eq('owner', uid)
            .single();
        final remote = row['data'] as Json;
        db = base == null
            ? _copy(remote)
            : _copy(merge(base, db, remote) as Object);
        base = _copy(remote);
        at = row['updated_at'] as String;
        await _persist();
        notifyListeners();
      }
      if (allowed && (head == null || !same(db, base))) {
        final sent = _copy(db);
        if (!validData(sent, utf8.encode(jsonEncode(sent)).length))
          throw 'Invalid data';
        final values = {
          'data': sent,
          'updated_at': DateTime.now().toUtc().toIso8601String(),
        };
        final rows = head == null
            ? await sb.from('app_state').insert(values).select('updated_at')
            : await sb
                  .from('app_state')
                  .update(values)
                  .eq('owner', uid)
                  .eq('updated_at', at!)
                  .select('updated_at');
        if (rows.isNotEmpty) {
          base = sent;
          at = rows.first['updated_at'] as String;
          await _persist();
        }
      }
      if (error != null) {
        error = null;
        notifyListeners();
      }
    } catch (_) {
      error = 'Not synced yet. Retrying.';
      notifyListeners();
    } finally {
      _busy = false;
    }
  }

  void log(String who, String text) {
    final l = (db['log'] ??= []) as List;
    l.insert(0, {
      't': DateTime.now().millisecondsSinceEpoch,
      'who': who,
      'text': text,
    });
    if (l.length > 2000) l.removeRange(2000, l.length);
  }

  Future<void> changed() async {
    await _persist();
    notifyListeners();
    unawaited(sync());
  }

  Future<String?> login(String user, String pin) async {
    final u = user.trim().toLowerCase(),
        now = DateTime.now().millisecondsSinceEpoch;
    final tries = (db['tries'] ??= <String, dynamic>{}) as Map;
    final t = tries[u] ?? {'n': 0, 'until': 0};
    if (now < (t['until'] as num)) return 'Locked. Try again later.';
    final owner = u == (db['user'] ?? 'owner') && pin == db['pins']['owner'];
    final match = (db['teachers'] as List).where(
      (x) => x['user'] == u && x['pin'] == pin,
    );
    if (!owner && match.isEmpty) {
      final n = (t['n'] as int) + 1;
      tries[u] = {'n': n, 'until': lockMs(n) == 0 ? 0 : now + lockMs(n)};
      log('Unknown', 'Failed login for $u');
      await changed();
      return 'Wrong username or PIN';
    }
    tries.remove(u);
    teacher = owner ? 0 : match.first['id'] as int;
    final added = at == null ? 0 : runPlans(db, DateTime.now());
    if (added > 0) log('Owner', 'Created $added fees from monthly plans');
    if (!owner) match.first['seen'] = now;
    await changed();
    return null;
  }

  void logout() {
    teacher = null;
    notifyListeners();
  }
}
