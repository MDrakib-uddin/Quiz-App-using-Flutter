import 'package:flutter_test/flutter_test.dart';
import 'package:quiz_app/main.dart';

void main() {
  test('Subject model parses JSON', () {
    final s = Subject.fromJson({'id': '1', 'name': 'Test', 'questionCount': 5});
    expect(s.id, '1');
    expect(s.questionCount, 5);
  });
}
