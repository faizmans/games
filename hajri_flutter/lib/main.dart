import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import 'extras.dart';
import 'rules.dart';
import 'screens.dart';
import 'store.dart';

const ink = Color(0xFF0C1030),
    blue = Color(0xFF3347FF),
    lime = Color(0xFFC9FF5A),
    red = Color(0xFFFF375F),
    bg = Color(0xFFEEF0F7);
late final ChangeNotifierProvider<Store> store;

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Supabase.initialize(
    url: const String.fromEnvironment('SUPABASE_URL'),
    anonKey: const String.fromEnvironment('SUPABASE_ANON_KEY'),
  );
  final prefs = await SharedPreferences.getInstance();
  store = ChangeNotifierProvider((_) => Store(prefs)..checkSubscription());
  runApp(
    ProviderScope(
      child: MaterialApp(
        title: 'Hajri',
        theme: ThemeData(
          colorSchemeSeed: blue,
          scaffoldBackgroundColor: bg,
          filledButtonTheme: FilledButtonThemeData(
            style: FilledButton.styleFrom(
              minimumSize: const Size.fromHeight(52),
            ),
          ),
          inputDecorationTheme: InputDecorationTheme(
            filled: true,
            fillColor: Colors.white,
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(16),
              borderSide: BorderSide.none,
            ),
          ),
        ),
        home: const Root(),
      ),
    ),
  );
}

class Root extends ConsumerStatefulWidget {
  const Root({super.key});
  @override
  ConsumerState<Root> createState() => _RootState();
}

class _RootState extends ConsumerState<Root> {
  Timer? idle;
  void bump() {
    idle?.cancel();
    idle = Timer(const Duration(minutes: 5), () => ref.read(store).logout());
  }

  @override
  void initState() {
    super.initState();
    bump();
  }

  @override
  void dispose() {
    idle?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = ref.watch(store);
    final Widget page;
    if (!s.signedIn) {
      page = EntryForm(
        key: const ValueKey('class'),
        title: 'Sign in your class',
        labels: const ['Email', 'Password'],
        secret: const [false, true],
        action: (v) => s.classSignIn(v[0], v[1]),
      );
    } else if (!s.allowed) {
      page = Scaffold(
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Text(
                  'Subscription needed, or connect to the internet to check it.',
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 16),
                FilledButton(
                  onPressed: s.checkSubscription,
                  child: const Text('Check again'),
                ),
              ],
            ),
          ),
        ),
      );
    } else if (s.at == null) {
      page = const Scaffold(
        body: Center(child: Text('Loading your class data...')),
      );
    } else if (s.teacher == null) {
      page = EntryForm(
        key: const ValueKey('pin'),
        title: 'Hajri',
        footer: 'Crafted by @zyrac__',
        labels: const ['Username', 'PIN'],
        secret: const [false, true],
        action: (v) => s.login(v[0], v[1]),
      );
    } else if (s.teacher == 0 && s.db['pins']['owner'] == '1111') {
      page = EntryForm(
        key: const ValueKey('setup'),
        title: 'Set your owner PIN',
        labels: const ['New PIN (6 to 8 digits)', 'Repeat PIN'],
        secret: const [true, true],
        action: (v) async {
          if (!validOwnerPin(v[0]) || v[0] != v[1])
            return 'Use a harder PIN and type it twice';
          s.db['pins']['owner'] = v[0];
          s.log('Owner', 'Changed owner login');
          await s.changed();
          return null;
        },
      );
    } else {
      page = const Shell();
    }
    return Listener(onPointerDown: (_) => bump(), child: page);
  }
}

class EntryForm extends StatefulWidget {
  const EntryForm({
    super.key,
    required this.title,
    required this.labels,
    required this.secret,
    required this.action,
    this.footer,
  });
  final String title;
  final String? footer;
  final List<String> labels;
  final List<bool> secret;
  final Future<String?> Function(List<String>) action;
  @override
  State<EntryForm> createState() => _EntryFormState();
}

class _EntryFormState extends State<EntryForm> {
  late final fields = List.generate(
    widget.labels.length,
    (_) => TextEditingController(),
  );
  String? error;
  bool busy = false;
  Future<void> submit() async {
    setState(() => busy = true);
    final e = await widget.action([for (final f in fields) f.text]);
    if (mounted)
      setState(() {
        busy = false;
        error = e;
      });
  }

  @override
  void dispose() {
    for (final f in fields) {
      f.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: ink,
    body: Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 400),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                widget.title,
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 36,
                  fontWeight: FontWeight.w800,
                ),
              ),
              for (var i = 0; i < fields.length; i++)
                Padding(
                  padding: const EdgeInsets.only(top: 12),
                  child: TextField(
                    controller: fields[i],
                    obscureText: widget.secret[i],
                    autocorrect: false,
                    decoration: InputDecoration(hintText: widget.labels[i]),
                  ),
                ),
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 12),
                child: Text(error ?? '', style: const TextStyle(color: lime)),
              ),
              FilledButton(
                onPressed: busy ? null : submit,
                child: Text(busy ? 'Please wait...' : 'Continue'),
              ),
              if (widget.footer != null)
                Padding(
                  padding: const EdgeInsets.only(top: 24),
                  child: Text(
                    widget.footer!,
                    textAlign: TextAlign.center,
                    style: const TextStyle(color: Colors.white54),
                  ),
                ),
            ],
          ),
        ),
      ),
    ),
  );
}

class Attendance extends ConsumerStatefulWidget {
  const Attendance({super.key});
  @override
  ConsumerState<Attendance> createState() => _AttendanceState();
}

class _AttendanceState extends ConsumerState<Attendance> {
  int? batch;
  final draft =
      <
        String,
        String
      >{}; // only what the user tapped, so sync never overwrites it

  @override
  Widget build(BuildContext context) {
    final s = ref.watch(store);
    final batches = [
      ...batchesFor(s.db, s.teacher!),
      if (s.teacher == 0 && studentsIn(s.db, 0, 0).isNotEmpty)
        {'id': 0, 'name': 'No batch'},
    ];
    if (!batches.any((b) => b['id'] == batch))
      batch = batches.isEmpty ? null : batches.first['id'] as int;
    final students = batch == null ? [] : studentsIn(s.db, s.teacher!, batch!);
    final day = DateTime.now().toIso8601String().substring(0, 10);
    final saved = Map<String, dynamic>.from(s.db['attendance'][day] ?? {});
    String mark(dynamic st) =>
        draft['${st['id']}'] ?? saved['${st['id']}'] ?? 'P';
    final absent = students.where((x) => mark(x) == 'A').length;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Attendance'),
        actions: [
          IconButton(
            onPressed: s.logout,
            icon: const Icon(Icons.logout),
            tooltip: 'Log out',
          ),
        ],
      ),
      body: Column(
        children: [
          if (s.error != null)
            Text(s.error!, style: const TextStyle(color: red)),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 12),
            child: Row(
              children: [
                for (final b in batches)
                  Padding(
                    padding: const EdgeInsets.all(4),
                    child: ChoiceChip(
                      label: Text('${b['name']}'),
                      selected: b['id'] == batch,
                      onSelected: (_) => setState(() {
                        batch = b['id'] as int;
                        draft.clear();
                      }),
                    ),
                  ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(8),
            child: Text(
              '${students.length - absent} present, $absent absent',
              style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w800),
            ),
          ),
          Expanded(
            child: students.isEmpty
                ? const Center(child: Text('No students in your batches yet.'))
                : ListView(
                    padding: const EdgeInsets.all(12),
                    children: [
                      for (final st in students)
                        Card(
                          color: mark(st) == 'A' ? red : Colors.white,
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(22),
                          ),
                          child: ListTile(
                            minVerticalPadding: 16,
                            title: Text(
                              '${st['name']}',
                              style: const TextStyle(
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                            subtitle: Text(
                              mark(st) == 'A' ? 'Absent' : 'Present',
                            ),
                            onTap: () => setState(
                              () => draft['${st['id']}'] = mark(st) == 'A'
                                  ? 'P'
                                  : 'A',
                            ),
                          ),
                        ),
                    ],
                  ),
          ),
        ],
      ),
      bottomNavigationBar: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: FilledButton(
            onPressed: students.isEmpty
                ? null
                : () async {
                    final changedMarks = students
                        .where(
                          (x) =>
                              saved['${x['id']}'] != null &&
                              saved['${x['id']}'] != mark(x),
                        )
                        .length;
                    s.db['attendance'][day] = {
                      ...saved,
                      for (final x in students) '${x['id']}': mark(x),
                    };
                    if (changedMarks > 0)
                      s.log(
                        s.teacher == 0 ? 'Owner' : 'Teacher',
                        'Changed attendance for $day: $changedMarks saved marks changed',
                      );
                    draft.clear();
                    await s.changed();
                    if (!context.mounted) return;
final away = [for (final x in students) if (s.db['attendance'][day]['${x['id']}'] == 'A' && '${x['phone'] ?? ''}'.isNotEmpty) x];
if (away.isEmpty) {
  ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Attendance saved')));
  return;
}
await showModalBottomSheet<void>(context: context, builder: (_) => SafeArea(child: ListView(shrinkWrap: true, children: [
  const ListTile(title: Text('Attendance saved. Tell absent parents:')),
  for (final x in away) ListTile(title: Text('${x['name']}'), trailing: const Icon(Icons.send),
    onTap: () => openWhatsApp('${x['phone']}', '${x['name']} was absent from class on $day.'))])));
                  },
            child: Text('Save attendance, $absent absent'),
          ),
        ),
      ),
    );
  }
}
