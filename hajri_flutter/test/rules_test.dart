import 'package:flutter_test/flutter_test.dart';
import 'package:hajri/rules.dart';

void main() {
  test('merge keeps changes from both devices', () {
    final b = {
      'students': [
        {'id': 1},
      ],
      'attendance': {
        'd': {'1': 'P', '2': 'P'},
      },
    };
    final l = {
      'students': [
        {'id': 1},
        {'id': 5},
      ],
      'attendance': {
        'd': {'1': 'A', '2': 'P'},
      },
    };
    final r = {
      'students': [
        {'id': 6},
      ],
      'attendance': {
        'd': {'1': 'P', '2': 'A'},
      },
    };
    final m = merge(b, l, r);
    expect((m['students'] as List).map((x) => x['id']).toSet(), {5, 6});
    expect(m['attendance']['d'], {'1': 'A', '2': 'A'});
  });
  test('merge keeps unknown keys and gives conflicts to remote', () {
    final m = merge({'x': 1}, {'x': 2, 'extra': true}, {'x': 3});
    expect(m, {'x': 3, 'extra': true});
  });
  test('teacher sees only assigned batches', () {
    final db = {
      'batches': [
        {'id': 1, 'teacher': 9},
        {'id': 2, 'teacher': 8},
      ],
      'students': [
        {'id': 1, 'batch': 1},
        {'id': 2, 'batch': 2},
      ],
    };
    expect(studentsIn(db, 9, 1).length, 1);
    expect(studentsIn(db, 9, 2), isEmpty);
  });
  test('plan fee id matches the web app', () {
    expect(planFeeId(1, 2, '2026-12'), -5676888459);
  });
  test('lockout, PIN and subscription rules', () {
    expect(
      [lockMs(4), lockMs(5), lockMs(10), lockMs(50)],
      [0, 60000, 120000, 1800000],
    );
    expect(validOwnerPin('123456'), isFalse);
    final now = DateTime.utc(2026, 12, 30);
    final s = {
      'active': true,
      'until': '2026-12-27',
      'at': now.millisecondsSinceEpoch,
    };
    expect(subscriptionOk(s, now), isTrue);
    expect(subscriptionOk(s, DateTime.utc(2026, 12, 31)), isFalse);
  });
  test('students, fees and UTR rules', () {
    final db = emptyData();
    expect(addStudent(db, 'A', '', 0), null);
    expect(addStudent(db, 'a', '', 0) == null, isFalse);
    expect(createFees(db, 500, '2026-12-05', null), null);
    expect(createFees(db, 500, '2026-12-05', null) == null, isFalse);
    final fee = (db['fees'] as List).first as Map;
    expect(submitUtr(db, fee, '123') == null, isFalse);
    expect(submitUtr(db, fee, '123456789012'), null);
    markPaid(fee, '2026-12-30');
    expect(fee['status'], 'paid');
  });
  test('UPI link, receipt and monthly plans', () {
    final db = emptyData()..['upi'] = 'a@bank';
    expect(upiLink(db, 5, 'A B').startsWith('upi://pay?pa=a@bank&'), isTrue);
    expect(receiptNo(-1234567890), 'R34567890');
    addStudent(db, 'A', '', 0);
    db['plans'] = [{'id': 1, 'batch': 'all', 'amt': 500, 'day': 5, 'last': '2026-11'}];
    expect(runPlans(db, DateTime(2027, 1, 2)), 2);
    expect(runPlans(db, DateTime(2027, 1, 2)), 0);
    expect((db['fees'] as List).last['due'], '2027-01-05');
  });
}
