import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'extras.dart';
import 'main.dart';
import 'rules.dart';
import 'store.dart';

Future<List<String>?> ask(
  BuildContext c,
  String title,
  List<String> labels,
) async {
  final values = List.filled(labels.length, '');
  return showDialog<List<String>>(
    context: c,
    builder: (c) => AlertDialog(
      title: Text(title),
      content: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            for (var i = 0; i < labels.length; i++)
              TextField(
                onChanged: (v) => values[i] = v,
                decoration: InputDecoration(labelText: labels[i]),
              ),
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(c),
          child: const Text('Cancel'),
        ),
        TextButton(
          onPressed: () => Navigator.pop(c, values),
          child: const Text('Save'),
        ),
      ],
    ),
  );
}

Future<void> done(
  BuildContext c,
  Store s,
  String? error, [
  String? logText,
]) async {
  if (error != null) {
    ScaffoldMessenger.of(c).showSnackBar(SnackBar(content: Text(error)));
    return;
  }
  if (logText != null) s.log(s.teacher == 0 ? 'Owner' : 'Teacher', logText);
  await s.changed();
}

class Shell extends ConsumerStatefulWidget {
  const Shell({super.key});
  @override
  ConsumerState<Shell> createState() => _ShellState();
}

class _ShellState extends ConsumerState<Shell> {
  int tab = 0;
  @override
  Widget build(BuildContext context) {
    final s = ref.watch(store), owner = s.teacher == 0;
    final pending = !same(s.db, s.base);
    return Scaffold(
      body: Column(
        children: [
          if (pending || s.error != null)
            Material(
              color: lime,
              child: SafeArea(
                bottom: false,
                child: Padding(
                  padding: const EdgeInsets.all(8),
                  child: Center(
                    child: Text(
                      pending
                          ? 'Saved on this phone. Will sync when online.'
                          : 'Offline. Showing saved data.',
                    ),
                  ),
                ),
              ),
            ),
          Expanded(
            child: IndexedStack(
              index: tab,
              children: [
                const Attendance(),
                const Fees(),
                const Students(),
                if (owner) const Batches(),
                if (owner) const Settings(),
              ],
            ),
          ),
        ],
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: tab,
        indicatorColor: lime,
        onDestinationSelected: (i) => setState(() => tab = i),
        destinations: [
          const NavigationDestination(
            icon: Icon(Icons.fact_check_outlined),
            label: 'Attendance',
          ),
          const NavigationDestination(
            icon: Icon(Icons.currency_rupee),
            label: 'Fees',
          ),
          const NavigationDestination(
            icon: Icon(Icons.people_outline),
            label: 'Students',
          ),
          if (owner)
            const NavigationDestination(
              icon: Icon(Icons.grid_view),
              label: 'Batches',
            ),
        if (owner) const NavigationDestination(icon: Icon(Icons.settings_outlined), label: 'Settings'),
        ],
      ),
    );
  }
}

List visibleStudents(Store s) => [
  for (final x in s.db['students'] as List)
    if (s.teacher == 0 ||
        batchesFor(s.db, s.teacher!).any((b) => b['id'] == x['batch']))
      x,
];

class Fees extends ConsumerWidget {
  const Fees({super.key});
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final s = ref.watch(store), owner = s.teacher == 0;
    final names = {for (final x in visibleStudents(s)) x['id']: '${x['name']}'};
    final fees = [
      for (final f in s.db['fees'] as List)
        if (names.containsKey(f['sid'])) f as Map,
    ];
    final day = istDate(DateTime.now());
    return Scaffold(
      appBar: AppBar(title: const Text('Fees')),
      floatingActionButton: owner
          ? FloatingActionButton.extended(
              heroTag: 'fee',
              label: const Text('Create fees'),
              onPressed: () async {
                final v = await ask(context, 'Fees for all students', [
                  'Amount',
                  'Due date (YYYY-MM-DD)',
                ]);
                if (v == null || !context.mounted) return;
                final amount = int.tryParse(v[0]) ?? 0;
                await done(
                  context,
                  s,
                  createFees(s.db, amount, v[1], null),
                  'Created fees of $amount, due ${v[1]}',
                );
              },
            )
          : null,
      body: fees.isEmpty
          ? const Center(child: Text('No fees yet'))
          : ListView(
              padding: const EdgeInsets.fromLTRB(12, 12, 12, 90),
              children: [
                for (final f in fees)
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(12),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            '${names[f['sid']]}  ₹${f['amt']}',
                            style: const TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          Text(
                            'Due ${f['due']}, ${f['status'] == 'due'
                                ? 'unpaid'
                                : f['status'] == 'check'
                                ? 'UTR ${f['utr']} to approve'
                                : 'paid'}',
                          ),
                          Wrap(
                            spacing: 8,
                            children: [
                              if (f['status'] == 'due') TextButton(child: const Text('Send QR'), onPressed: () {
  if (s.db['upi'] == 'yourname@bank') { done(context, s, 'Set the UPI ID in Settings first'); return; }
  Navigator.push(context, MaterialPageRoute(builder: (_) => ShareCard(qr: upiLink(s.db, f['amt'] as num, names[f['sid']]!),
    lines: ['${s.db['payee']}', '₹${f['amt']}', 'Fee for ${names[f['sid']]}, due ${f['due']}', 'UPI ID: ${s.db['upi']}'],
    text: 'Fee of ₹${f['amt']} for ${names[f['sid']]}. UPI ID: ${s.db['upi']}')));
}),
if (f['status'] == 'paid') TextButton(child: const Text('Receipt'), onPressed: () {
  final no = receiptNo(f['id'] as int);
  Navigator.push(context, MaterialPageRoute(builder: (_) => ShareCard(
    lines: ['${s.db['payee']}', '₹${f['amt']}', 'Fee receipt $no', 'Received from ${names[f['sid']]}', 'Due ${f['due']}', 'Paid on ${f['paidAt'] ?? 'not recorded'}', '${f['utr']}'.isEmpty ? 'Cash or manual entry' : 'UTR ${f['utr']}'],
    text: 'Receipt $no: ₹${f['amt']} received for ${names[f['sid']]}. Thank you.')));
}),
if (f['status'] == 'due')
                                TextButton(
                                  child: const Text('Save UTR'),
                                  onPressed: () async {
                                    final v = await ask(
                                      context,
                                      'UPI reference',
                                      ['12-digit UTR'],
                                    );
                                    if (v != null && context.mounted)
                                      await done(
                                        context,
                                        s,
                                        submitUtr(s.db, f, v[0]),
                                        'Saved UTR ${v[0]}',
                                      );
                                  },
                                ),
                              if (owner && f['status'] != 'paid')
                                TextButton(
                                  child: Text(
                                    f['status'] == 'check'
                                        ? 'Approve'
                                        : 'Cash received',
                                  ),
                                  onPressed: () async {
                                    final how = f['status'] == 'check'
                                        ? 'Marked paid'
                                        : 'Cash received';
                                    markPaid(f, day);
                                    await done(
                                      context,
                                      s,
                                      null,
                                      '$how: ${f['amt']} for ${names[f['sid']]}',
                                    );
                                  },
                                ),
                              if (owner && f['status'] == 'check')
                                TextButton(
                                  child: const Text('Reject'),
                                  onPressed: () async {
                                    rejectFee(f);
                                    await done(
                                      context,
                                      s,
                                      null,
                                      'Rejected payment: ${names[f['sid']]}',
                                    );
                                  },
                                ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ),
              ],
            ),
    );
  }
}

class Students extends ConsumerStatefulWidget {
  const Students({super.key});
  @override
  ConsumerState<Students> createState() => _StudentsState();
}

class _StudentsState extends ConsumerState<Students> {
  String query = '';
  @override
  Widget build(BuildContext context) {
    final s = ref.watch(store), owner = s.teacher == 0;
    final batchName = {
      for (final b in s.db['batches'] as List) b['id']: '${b['name']}',
    };
    final list = visibleStudents(s)
        .where(
          (x) => '${x['name']}'.toLowerCase().contains(query.toLowerCase()),
        )
        .toList();
    return Scaffold(
      appBar: AppBar(title: const Text('Students')),
      floatingActionButton: owner
          ? FloatingActionButton.extended(
              heroTag: 'student',
              label: const Text('Add student'),
              onPressed: () async {
                final batch = await showDialog<int>(
                  context: context,
                  builder: (c) => SimpleDialog(
                    title: const Text('Choose batch'),
                    children: [
                      SimpleDialogOption(
                        onPressed: () => Navigator.pop(c, 0),
                        child: const Text('No batch'),
                      ),
                      for (final e in batchName.entries)
                        SimpleDialogOption(
                          onPressed: () => Navigator.pop(c, e.key as int),
                          child: Text(e.value),
                        ),
                    ],
                  ),
                );
                if (batch == null || !context.mounted) return;
                final v = await ask(context, 'New student', [
                  'Name',
                  'Parent phone (10 digits)',
                ]);
                if (v != null && context.mounted)
                  await done(context, s, addStudent(s.db, v[0], v[1], batch));
              },
            )
          : null,
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(12),
            child: TextField(
              onChanged: (v) => setState(() => query = v),
              decoration: const InputDecoration(hintText: 'Search name'),
            ),
          ),
          Expanded(
            child: ListView(
              padding: const EdgeInsets.fromLTRB(12, 0, 12, 90),
              children: [
                for (final x in list)
                  Card(
                    child: ListTile(
                      title: Text('${x['name']}'),
                      subtitle: Text(
                        '${batchName[x['batch']] ?? 'No batch'}  ${x['phone'] ?? ''}',
                      ),
  onTap: !owner ? null : () async {
    final v = await ask(context, 'Edit ${x['name']}', ['New name (blank keeps it)', 'Parent phone (10 digits)']);
    if (v == null || !context.mounted) return;
    if (v[1].isNotEmpty && !RegExp(r'^[0-9]{10}$').hasMatch(v[1])) return done(context, s, 'Phone needs 10 digits');
    if (v[0].trim().isNotEmpty) x['name'] = v[0].trim();
    if (v[1].isNotEmpty) x['phone'] = v[1];
    await done(context, s, null);
  },
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class Batches extends ConsumerWidget {
  const Batches({super.key});
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final s = ref.watch(store);
    final teachers = s.db['teachers'] as List;
    final names = {for (final t in teachers) t['id']: '${t['name']}'};
    return Scaffold(
      appBar: AppBar(
        title: const Text('Batches and teachers'),
        actions: [
          TextButton(
            child: const Text('+ Batch'),
            onPressed: () async {
              final v = await ask(context, 'New batch', [
                'Name',
                'Start time (HH:MM)',
              ]);
              if (v != null && context.mounted)
                await done(context, s, addBatch(s.db, v[0], v[1]));
            },
          ),
          TextButton(
            child: const Text('+ Teacher'),
            onPressed: () async {
              final v = await ask(context, 'New teacher', [
                'Name',
                'Username',
                'PIN',
              ]);
              if (v != null && context.mounted)
                await done(
                  context,
                  s,
                  addTeacher(s.db, v[0], v[1], v[2]),
                  'Added teacher ${v[0]}',
                );
            },
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(12),
        children: [
          for (final b in s.db['batches'] as List)
            Card(
              child: ListTile(
                title: Text('${b['name']}'),
                subtitle: Text(
                  '${b['time']}, ${names[b['teacher']] ?? 'No teacher'}',
                ),
                trailing: const Icon(Icons.edit),
                onTap: () async {
                  final id = await showDialog<int>(
                    context: context,
                    builder: (c) => SimpleDialog(
                      title: const Text('Assign teacher'),
                      children: [
                        SimpleDialogOption(
                          onPressed: () => Navigator.pop(c, 0),
                          child: const Text('No teacher'),
                        ),
                        for (final t in teachers)
                          SimpleDialogOption(
                            onPressed: () => Navigator.pop(c, t['id'] as int),
                            child: Text('${t['name']}'),
                          ),
                      ],
                    ),
                  );
                  if (id == null || !context.mounted) return;
                  b['teacher'] = id;
                  await done(context, s, null);
                },
              ),
            ),
        ],
      ),
    );
  }
}
