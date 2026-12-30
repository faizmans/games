// Pure Dart rules, matching the web app (v38).
import 'dart:math';

typedef Json = Map<String, dynamic>;
const _none = Object();

bool same(Object? a, Object? b) {
  if (a is Map && b is Map)
    return a.length == b.length &&
        a.keys.every((k) => b.containsKey(k) && same(a[k], b[k]));
  if (a is List && b is List)
    return a.length == b.length &&
        List.generate(a.length, (i) => same(a[i], b[i])).every((x) => x);
  return a == b;
}

/// Three-way merge: one-sided changes are kept, real conflicts go to remote.
dynamic merge(dynamic b, dynamic l, dynamic r) {
  if (same(l, r) || same(l, b)) return r;
  if (same(r, b)) return l;
  if (l is List && r is List) {
    Json byId(dynamic a) => {
      if (a is List)
        for (final x in a) '${x['id'] ?? '${x['t']}${x['text']}'}': x,
    };
    final out = (merge(byId(b), byId(l), byId(r)) as Map).values.toList();
    if (out.isNotEmpty && out.first['text'] != null)
      out.sort((x, y) => (y['t'] as num).compareTo(x['t'] as num));
    return out;
  }
  if (l is Map && r is Map) {
    final Json out = {};
    for (final k in {...r.keys, ...l.keys}) {
      final bv = b is Map && b.containsKey(k) ? b[k] : _none;
      if (!l.containsKey(k)) {
        if (identical(bv, _none) || !same(bv, r[k])) out['$k'] = r[k];
      } else if (!r.containsKey(k)) {
        if (identical(bv, _none) || !same(bv, l[k])) out['$k'] = l[k];
      } else {
        out['$k'] = merge(identical(bv, _none) ? null : bv, l[k], r[k]);
      }
    }
    return out;
  }
  return r;
}

int planFeeId(Object planId, Object studentId, String month) {
  var h = 7;
  for (final c in '$planId|$studentId|$month'.codeUnits) {
    h = (h * 31 + c) % 9007199254;
  }
  return -(h + 1);
}

int newId() =>
    DateTime.now().millisecondsSinceEpoch * 100 + Random().nextInt(100);

Json emptyData() => {
  'upi': 'yourname@bank',
  'payee': 'Your Tuition Class',
  'user': 'owner',
  'pins': {'owner': '1111'},
  'students': [],
  'batches': [],
  'teachers': [],
  'fees': [],
  'attendance': {},
  'log': [],
  'tries': {},
};

/// Teacher id 0 means the owner.
List batchesFor(Json db, int teacher) => (db['batches'] as List)
    .where((b) => teacher == 0 || b['teacher'] == teacher)
    .toList();
List studentsIn(Json db, int teacher, int batch) {
  if (teacher != 0 && !batchesFor(db, teacher).any((b) => b['id'] == batch))
    return [];
  return (db['students'] as List)
      .where((s) => (s['batch'] ?? 0) == batch)
      .toList();
}

int lockMs(int failures) =>
    failures % 5 != 0 ? 0 : 60000 * min(30, pow(2, failures ~/ 5 - 1).toInt());
bool validOwnerPin(String p) =>
    RegExp(r'^[0-9]{6,8}$').hasMatch(p) &&
    !['123456', '000000', '111111'].contains(p);

String istDate(DateTime now) => now
    .toUtc()
    .add(const Duration(hours: 5, minutes: 30))
    .toIso8601String()
    .substring(0, 10);

/// Cached subscription: paid_until + 3 days grace, trusted offline for 7 days.
bool subscriptionOk(Json? s, DateTime now) {
  if (s == null || s['active'] != true || s['until'] == null) return false;
  if (now.millisecondsSinceEpoch - (s['at'] as int) >
      const Duration(days: 7).inMilliseconds)
    return false;
  final end = DateTime.parse('${s['until']}T00:00:00Z')
      .add(const Duration(days: 3))
      .toIso8601String()
      .substring(0, 10);
  return istDate(now).compareTo(end) <= 0;
}

bool validData(Json d, int bytes) =>
    ['students', 'fees', 'batches', 'teachers'].every((k) => d[k] is List) &&
    d['attendance'] is Map &&
    d['pins'] is Map &&
    bytes < 5000000;

// Owner actions. Each returns an error message, or null when done.
List _list(Json db, String k) => (db[k] ??= []) as List;
String? addStudent(Json db, String name, String phone, int batch) {
  final n = name.trim();
  if (n.isEmpty) return 'Enter a name';
  if (phone.isNotEmpty && !RegExp(r'^[0-9]{10}$').hasMatch(phone))
    return 'Phone needs 10 digits';
  if (_list(db, 'students').any(
    (s) =>
        '${s['name']}'.toLowerCase() == n.toLowerCase() && s['phone'] == phone,
  ))
    return 'Student already added';
  _list(db, 'students').add(<String, dynamic>{
    'id': newId(),
    'name': n,
    'phone': phone,
    'batch': batch,
  });
  return null;
}

/// [batch] null means all students.
String? createFees(Json db, num amount, String due, int? batch) {
  if (amount <= 0 || !RegExp(r'^\d{4}-\d{2}-\d{2}$').hasMatch(due))
    return 'Check the amount and date (YYYY-MM-DD)';
  final fees = _list(db, 'fees');
  var made = 0;
  for (final s in _list(db, 'students')) {
    if (batch != null && (s['batch'] ?? 0) != batch) continue;
    if (fees.any(
      (f) => f['sid'] == s['id'] && f['due'] == due && f['amt'] == amount,
    ))
      continue;
    fees.add(<String, dynamic>{
      'id': newId(),
      'sid': s['id'],
      'amt': amount,
      'due': due,
      'status': 'due',
      'utr': '',
    });
    made++;
  }
  return made == 0 ? 'No new fees to create' : null;
}

String? submitUtr(Json db, Map fee, String utr) {
  if (fee['status'] != 'due') return 'This fee is not due';
  if (!RegExp(r'^[0-9]{12}$').hasMatch(utr)) return 'UTR needs 12 digits';
  if (_list(db, 'fees').any((f) => f['utr'] == utr))
    return 'This UTR is already used';
  fee['utr'] = utr;
  fee['status'] = 'check';
  return null;
}

void markPaid(Map fee, String day) {
  fee['status'] = 'paid';
  fee['paidAt'] = day;
}

void rejectFee(Map fee) {
  fee['status'] = 'due';
  fee['utr'] = '';
}

String? addBatch(Json db, String name, String time) {
  final n = name.trim();
  if (n.isEmpty ||
      _list(
        db,
        'batches',
      ).any((b) => '${b['name']}'.toLowerCase() == n.toLowerCase()))
    return 'Use a new batch name';
  _list(db, 'batches').add(<String, dynamic>{
    'id': newId(),
    'name': n,
    'time': time.trim(),
    'teacher': 0,
  });
  return null;
}

String? addTeacher(Json db, String name, String user, String pin) {
  final u = user.trim().toLowerCase();
  if (name.trim().isEmpty || !RegExp(r'^[a-z0-9._]{3,20}$').hasMatch(u))
    return 'Check the name and username';
  if (!RegExp(r'^[0-9]{4,8}$').hasMatch(pin)) return 'PIN needs 4 to 8 digits';
  if (u == (db['user'] ?? 'owner') ||
      _list(db, 'teachers').any((t) => t['user'] == u))
    return 'Username already taken';
  _list(db, 'teachers').add(<String, dynamic>{
    'id': newId(),
    'name': name.trim(),
    'user': u,
    'pin': pin,
  });
  return null;
}

String upiLink(Json db, num amt, String student) =>
    'upi://pay?pa=${Uri.encodeComponent('${db['upi']}').replaceAll('%40', '@')}'
    '&pn=${Uri.encodeComponent('${db['payee']}')}&am=${amt.toStringAsFixed(2)}&cu=INR&tn=${Uri.encodeComponent('Fee $student')}';
String receiptNo(int feeId) {
  final d = '${feeId.abs()}';
  return 'R${d.length > 8 ? d.substring(d.length - 8) : d}';
}

Uri waLink(String phone, String text) => Uri.parse(
  'https://wa.me/${phone.length == 10 ? '91$phone' : phone}?text=${Uri.encodeComponent(text)}',
);

/// Adds missed monthly fees. Returns how many were added.
int runPlans(Json db, DateTime today) {
  String month(DateTime d) => d.toIso8601String().substring(0, 7);
  var made = 0;
  for (final p in (db['plans'] ?? []) as List) {
    while ('${p['last']}'.compareTo(month(today)) < 0) {
      final last = DateTime.parse('${p['last']}-15');
      p['last'] = month(DateTime(last.year, last.month + 1, 15));
      for (final s in db['students'] as List) {
        if (p['batch'] != 'all' &&
            (s['batch'] ?? 0) != int.parse('${p['batch']}'))
          continue;
        final id = planFeeId(p['id'], s['id'], p['last']);
        if ((db['fees'] as List).any((f) => f['id'] == id)) continue;
        (db['fees'] as List).add(<String, dynamic>{
          'id': id,
          'sid': s['id'],
          'amt': p['amt'],
          'due': '${p['last']}-${'${p['day']}'.padLeft(2, '0')}',
          'status': 'due',
          'utr': '',
        });
        made++;
      }
    }
  }
  return made;
}
