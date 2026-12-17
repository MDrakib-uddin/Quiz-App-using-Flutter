import 'dart:convert';
import 'dart:math';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

// Android emulator থেকে host PC-তে যেতে 10.0.2.2 লাগে;
// Windows desktop / Chrome / physical device-এ localhost বা PC-র IP দিন
final String apiBase = defaultTargetPlatform == TargetPlatform.android
    ? 'http://10.0.2.2:3000'
    : 'http://localhost:3000';

class ApiException implements Exception {
  final String message;
  ApiException(this.message);
}

class ApiService {
  String? _token;

  Future<void> loadToken() async {
    final prefs = await SharedPreferences.getInstance();
    _token = prefs.getString('token');
  }

  Future<void> _saveToken(String token) async {
    _token = token;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('token', token);
  }

  Future<void> logout() async {
    _token = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('token');
  }

  Map<String, String> get _headers => {
        'Content-Type': 'application/json',
        if (_token != null) 'Authorization': 'Bearer $_token',
      };

  Future<http.Response> _send(
      String method, String path, [Map<String, dynamic>? body]) {
    final uri = Uri.parse('$apiBase$path');
    final encoded = body == null ? null : jsonEncode(body);
    switch (method) {
      case 'GET':
        return http
            .get(uri, headers: _headers)
            .timeout(const Duration(seconds: 10));
      case 'DELETE':
        return http
            .delete(uri, headers: _headers)
            .timeout(const Duration(seconds: 10));
      default:
        return http
            .post(uri, headers: _headers, body: encoded)
            .timeout(const Duration(seconds: 10));
    }
  }

  Future<Map<String, dynamic>> register({
    required String name,
    String? email,
    String? phone,
    required String password,
  }) async {
    final res = await _send('POST', '/api/auth/register', {
      'name': name,
      'email': email?.isEmpty == true ? null : email,
      'phone': phone?.isEmpty == true ? null : phone,
      'password': password,
    });
    final json = jsonDecode(res.body);
    if (res.statusCode >= 400) {
      throw ApiException(json['error']?.toString() ?? 'রেজিস্টার ব্যর্থ');
    }
    await _saveToken(json['token']);
    return json;
  }

  Future<void> login(
      {required String identifier, required String password}) async {
    final res = await _send('POST', '/api/auth/login', {
      'identifier': identifier,
      'password': password,
    });
    final json = jsonDecode(res.body);
    if (res.statusCode == 401) {
      throw ApiException('ভুল ইমেইল/ফোন বা পাসওয়ার্ড');
    }
    if (res.statusCode >= 400) {
      throw ApiException(json['error']?.toString() ?? 'লগইন ব্যর্থ');
    }
    await _saveToken(json['token']);
  }

  Future<List<Subject>> getSubjects() async {
    final res = await _send('GET', '/api/subjects');
    if (res.statusCode == 401) {
      await logout();
      throw ApiException('সেশন শেষ — আবার লগইন করুন');
    }
    final json = jsonDecode(res.body);
    if (res.statusCode >= 400) {
      throw ApiException(json['error']?.toString() ?? 'Subject লোড ব্যর্থ');
    }
    return (json['subjects'] as List)
        .map((s) => Subject.fromJson(s))
        .toList();
  }

  Future<List<QuizQuestion>> getQuiz(String subjectId) async {
    final res = await _send('GET', '/api/subjects/$subjectId/quiz');
    final json = jsonDecode(res.body);
    if (res.statusCode >= 400) {
      throw ApiException(json['error']?.toString() ?? 'কুইজ লোড ব্যর্থ');
    }
    return (json['questions'] as List)
        .map((q) => QuizQuestion.fromJson(q))
        .toList();
  }

  Future<AttemptResult> submitAttempt(
      String subjectId, List<Map<String, dynamic>> answers) async {
    final res = await _send('POST', '/api/attempts', {
      'subjectId': subjectId,
      'answers': answers,
    });
    final json = jsonDecode(res.body);
    if (res.statusCode >= 400) {
      throw ApiException(json['error']?.toString() ?? 'সাবমিট ব্যর্থ');
    }
    return AttemptResult.fromJson(json);
  }
}

class Subject {
  final String id;
  final String name;
  final int questionCount;
  const Subject(
      {required this.id, required this.name, required this.questionCount});

  factory Subject.fromJson(Map<String, dynamic> j) => Subject(
        id: j['id'],
        name: j['name'],
        questionCount: j['questionCount'] ?? 0,
      );
}

class QuizQuestion {
  final String id;
  final String text;
  final List<String> options;
  const QuizQuestion(
      {required this.id, required this.text, required this.options});

  factory QuizQuestion.fromJson(Map<String, dynamic> j) => QuizQuestion(
        id: j['id'],
        text: j['text'],
        options: List<String>.from(j['options']),
      );
}

class AttemptResult {
  final int score;
  final int total;
  final List<dynamic> results;
  const AttemptResult(
      {required this.score, required this.total, required this.results});

  factory AttemptResult.fromJson(Map<String, dynamic> j) => AttemptResult(
        score: j['score'],
        total: j['total'],
        results: j['results'] ?? [],
      );
}

final api = ApiService();

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await api.loadToken();
  runApp(const QuizApp());
}

class QuizApp extends StatelessWidget {
  const QuizApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'কুইজ অ্যাপ',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorSchemeSeed: const Color(0xFF6366F1),
        useMaterial3: true,
        scaffoldBackgroundColor: const Color(0xFFF1F5F9),
      ),
      home: api._token == null ? const LoginPage() : const SubjectsPage(),
    );
  }
}

// ---------------- Shared widgets ----------------

class AppLogo extends StatelessWidget {
  final double size;
  const AppLogo({super.key, this.size = 72});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(size * 0.28),
        gradient: const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFF6366F1), Color(0xFF8B5CF6)],
        ),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF6366F1).withValues(alpha: 0.35),
            blurRadius: 20,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Icon(Icons.quiz, color: Colors.white, size: size * 0.5),
    );
  }
}

// ---------------- Login / Register ----------------

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final _nameCtrl = TextEditingController();
  final _idCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  bool isRegister = false;
  bool loading = false;
  bool obscure = true;
  String? error;

  Future<void> _submit() async {
    setState(() {
      loading = true;
      error = null;
    });
    try {
      if (isRegister) {
        final id = _idCtrl.text.trim();
        await api.register(
          name: _nameCtrl.text.trim(),
          email: id.contains('@') ? id : null,
          phone: id.contains('@') ? null : id,
          password: _passCtrl.text,
        );
      } else {
        await api.login(
            identifier: _idCtrl.text.trim(), password: _passCtrl.text);
      }
      if (mounted) {
        Navigator.of(context).pushReplacement(
            MaterialPageRoute(builder: (_) => const SubjectsPage()));
      }
    } on ApiException catch (e) {
      setState(() => error = e.message);
    } catch (_) {
      setState(() => error = 'সার্ভারে সংযোগ করা যায়নি');
    } finally {
      if (mounted) setState(() => loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [Color(0xFF6366F1), Color(0xFF8B5CF6), Color(0xFFEC4899)],
          ),
        ),
        child: SafeArea(
          child: Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 400),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const AppLogo(size: 84),
                    const SizedBox(height: 16),
                    const Text('কুইজ অ্যাপ',
                        style: TextStyle(
                            fontSize: 28,
                            fontWeight: FontWeight.bold,
                            color: Colors.white)),
                    const SizedBox(height: 4),
                    Text(
                      isRegister ? 'নতুন অ্যাকাউন্ট তৈরি করুন' : 'লগইন করুন',
                      style: TextStyle(
                          fontSize: 15,
                          color: Colors.white.withValues(alpha: 0.85)),
                    ),
                    const SizedBox(height: 28),
                    Container(
                      padding: const EdgeInsets.all(24),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(24),
                        boxShadow: [
                          BoxShadow(
                            color: Colors.black.withValues(alpha: 0.15),
                            blurRadius: 30,
                            offset: const Offset(0, 12),
                          ),
                        ],
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          if (isRegister) ...[
                            _field(
                              controller: _nameCtrl,
                              label: 'নাম',
                              icon: Icons.person_outline,
                            ),
                            const SizedBox(height: 14),
                          ],
                          _field(
                            controller: _idCtrl,
                            label: isRegister
                                ? 'ইমেইল বা ফোন'
                                : 'ইমেইল / ফোন',
                            icon: Icons.alternate_email,
                            keyboardType: TextInputType.emailAddress,
                          ),
                          const SizedBox(height: 14),
                          TextField(
                            controller: _passCtrl,
                            obscureText: obscure,
                            decoration: InputDecoration(
                              labelText: 'পাসওয়ার্ড',
                              prefixIcon:
                                  const Icon(Icons.lock_outline, size: 20),
                              border: OutlineInputBorder(
                                  borderRadius: BorderRadius.circular(14)),
                              suffixIcon: IconButton(
                                icon: Icon(
                                  obscure
                                      ? Icons.visibility_off_outlined
                                      : Icons.visibility_outlined,
                                  size: 20,
                                ),
                                onPressed: () =>
                                    setState(() => obscure = !obscure),
                              ),
                            ),
                          ),
                          if (error != null) ...[
                            const SizedBox(height: 12),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                  horizontal: 12, vertical: 10),
                              decoration: BoxDecoration(
                                color: const Color(0xFFFEF2F2),
                                borderRadius: BorderRadius.circular(12),
                              ),
                              child: Text(error!,
                                  style: const TextStyle(
                                      color: Color(0xFFDC2626),
                                      fontSize: 13),
                                  textAlign: TextAlign.center),
                            ),
                          ],
                          const SizedBox(height: 20),
                          SizedBox(
                            height: 50,
                            child: FilledButton(
                              onPressed: loading ? null : _submit,
                              style: FilledButton.styleFrom(
                                shape: RoundedRectangleBorder(
                                    borderRadius:
                                        BorderRadius.circular(14)),
                                backgroundColor: const Color(0xFF6366F1),
                              ),
                              child: loading
                                  ? const SizedBox(
                                      height: 20,
                                      width: 20,
                                      child: CircularProgressIndicator(
                                          strokeWidth: 2,
                                          color: Colors.white))
                                  : Text(
                                      isRegister ? 'রেজিস্টার' : 'লগইন',
                                      style: const TextStyle(
                                          fontSize: 16,
                                          fontWeight: FontWeight.w600)),
                            ),
                          ),
                          const SizedBox(height: 8),
                          TextButton(
                            onPressed: () =>
                                setState(() => isRegister = !isRegister),
                            child: Text(
                              isRegister
                                  ? 'ইতিমধ্যে অ্যাকাউন্ট আছে? লগইন'
                                  : 'অ্যাকাউন্ট নেই? রেজিস্টার করুন',
                              style: const TextStyle(
                                  color: Color(0xFF6366F1),
                                  fontWeight: FontWeight.w500),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _field({
    required TextEditingController controller,
    required String label,
    required IconData icon,
    TextInputType? keyboardType,
  }) {
    return TextField(
      controller: controller,
      keyboardType: keyboardType,
      decoration: InputDecoration(
        labelText: label,
        prefixIcon: Icon(icon, size: 20),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
      ),
    );
  }
}

// ---------------- Subjects ----------------

class SubjectsPage extends StatefulWidget {
  const SubjectsPage({super.key});

  @override
  State<SubjectsPage> createState() => _SubjectsPageState();
}

class _SubjectsPageState extends State<SubjectsPage> {
  List<Subject>? subjects;
  String? error;

  static const _gradients = [
    [Color(0xFF6366F1), Color(0xFF8B5CF6)],
    [Color(0xFF06B6D4), Color(0xFF3B82F6)],
    [Color(0xFF10B981), Color(0xFF14B8A6)],
    [Color(0xFFF59E0B), Color(0xFFF97316)],
    [Color(0xFFEC4899), Color(0xFFF43F5E)],
    [Color(0xFF8B5CF6), Color(0xFFD946EF)],
  ];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final list = await api.getSubjects();
      if (mounted) setState(() => subjects = list);
    } on ApiException catch (e) {
      if (mounted) {
        setState(() {
          error = e.message;
          subjects = [];
        });
      }
    }
  }

  Future<void> _logout() async {
    await api.logout();
    if (mounted) {
      Navigator.of(context).pushAndRemoveUntil(
        MaterialPageRoute(builder: (_) => const LoginPage()),
        (_) => false,
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: const Text('বিষয় নির্বাচন',
            style: TextStyle(fontWeight: FontWeight.bold)),
        actions: [
          IconButton(
            icon: const Icon(Icons.logout_rounded),
            tooltip: 'লগআউট',
            onPressed: _logout,
          ),
        ],
      ),
      body: subjects == null
          ? const Center(child: CircularProgressIndicator())
          : error != null
              ? Center(child: Text(error!))
              : ListView.builder(
                  padding: const EdgeInsets.fromLTRB(20, 8, 20, 20),
                  itemCount: subjects!.length,
                  itemBuilder: (_, i) {
                    final s = subjects![i];
                    final g = _gradients[i % _gradients.length];
                    return Padding(
                      padding: const EdgeInsets.only(bottom: 14),
                      child: Material(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(18),
                        elevation: 0,
                        child: InkWell(
                          borderRadius: BorderRadius.circular(18),
                          onTap: s.questionCount == 0
                              ? null
                              : () => Navigator.of(context).push(
                                    MaterialPageRoute(
                                      builder: (_) => QuizPage(subject: s),
                                    ),
                                  ),
                          child: Container(
                            padding: const EdgeInsets.all(18),
                            decoration: BoxDecoration(
                              borderRadius: BorderRadius.circular(18),
                              border: Border.all(
                                  color: Colors.grey.shade200),
                            ),
                            child: Row(
                              children: [
                                Container(
                                  width: 52,
                                  height: 52,
                                  decoration: BoxDecoration(
                                    borderRadius:
                                        BorderRadius.circular(14),
                                    gradient: LinearGradient(
                                        colors: g),
                                  ),
                                  child: const Icon(Icons.menu_book_rounded,
                                      color: Colors.white, size: 26),
                                ),
                                const SizedBox(width: 16),
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    children: [
                                      Text(s.name,
                                          style: const TextStyle(
                                              fontSize: 17,
                                              fontWeight: FontWeight.w600)),
                                      const SizedBox(height: 4),
                                      Text('${s.questionCount}টি প্রশ্ন',
                                          style: TextStyle(
                                              color:
                                                  Colors.grey.shade600,
                                              fontSize: 13)),
                                    ],
                                  ),
                                ),
                                Container(
                                  padding: const EdgeInsets.all(8),
                                  decoration: BoxDecoration(
                                    color: const Color(0xFFF1F5F9),
                                    borderRadius:
                                        BorderRadius.circular(10),
                                  ),
                                  child: Icon(
                                    Icons.arrow_forward_ios_rounded,
                                    size: 14,
                                    color: s.questionCount == 0
                                        ? Colors.grey.shade300
                                        : const Color(0xFF6366F1),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                    );
                  },
                ),
    );
  }
}

// ---------------- Quiz ----------------

class QuizPage extends StatefulWidget {
  final Subject subject;
  const QuizPage({super.key, required this.subject});

  @override
  State<QuizPage> createState() => _QuizPageState();
}

class _QuizPageState extends State<QuizPage> {
  final Random _random = Random();
  List<QuizQuestion>? questions;
  int currentQuestion = 0;
  int? selectedOption;
  bool submitted = false;
  bool loading = true;
  String? error;
  late List<int> questionOrder;
  late List<int> optionOrder;
  final List<Map<String, dynamic>> _answers = [];

  static const _letters = ['A', 'B', 'C', 'D'];

  @override
  void initState() {
    super.initState();
    _loadQuiz();
  }

  QuizQuestion get currentQ =>
      questions![questionOrder[currentQuestion]];

  Future<void> _loadQuiz() async {
    try {
      final qs = await api.getQuiz(widget.subject.id);
      if (!mounted) return;
      setState(() {
        questions = qs;
        loading = false;
        questionOrder =
            List.generate(qs.length, (i) => i)..shuffle(_random);
        _shuffleOptions();
      });
    } on ApiException catch (e) {
      if (mounted) {
        setState(() {
          error = e.message;
          loading = false;
        });
      }
    }
  }

  void _shuffleOptions() {
    optionOrder = List.generate(
      currentQ.options.length,
      (i) => i,
    )..shuffle(_random);
  }

  void _submit() {
    if (selectedOption == null) return;
    setState(() => submitted = true);
  }

  void _next() {
    if (selectedOption != null) {
      _answers.add({
        'questionId': currentQ.id,
        'selectedIndex': optionOrder[selectedOption!],
      });
    }
    if (currentQuestion == questions!.length - 1) {
      _submitAll();
      return;
    }
    setState(() {
      currentQuestion++;
      selectedOption = null;
      submitted = false;
      _shuffleOptions();
    });
  }

  Future<void> _submitAll() async {
    setState(() => loading = true);
    try {
      final result = await api.submitAttempt(
          widget.subject.id, _answers);
      if (mounted) {
        Navigator.of(context).pushReplacement(
          MaterialPageRoute(
            builder: (_) => ResultPage(
              result: result,
              subjectName: widget.subject.name,
              questions: questions!,
              answers: _answers,
            ),
          ),
        );
      }
    } on ApiException catch (e) {
      if (mounted) {
        setState(() {
          loading = false;
          error = e.message;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (loading && questions == null) {
      return const Scaffold(
          body: Center(child: CircularProgressIndicator()));
    }
    if (error != null && questions == null) {
      return Scaffold(
        appBar: AppBar(title: Text(widget.subject.name)),
        body: Center(child: Text(error!)),
      );
    }

    final question = currentQ;
    final isLast = currentQuestion == questions!.length - 1;
    final progress =
        (currentQuestion + (submitted ? 1 : 0)) / questions!.length;

    return Scaffold(
      backgroundColor: Colors.transparent,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: Text(widget.subject.name,
            style: const TextStyle(fontWeight: FontWeight.bold)),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(6),
          child: Padding(
            padding: const EdgeInsets.fromLTRB(20, 0, 20, 12),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(4),
              child: LinearProgressIndicator(
                value: progress,
                minHeight: 6,
                backgroundColor: Colors.white,
                valueColor: const AlwaysStoppedAnimation(
                    Color(0xFF6366F1)),
              ),
            ),
          ),
        ),
      ),
      body: Padding(
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Container(
              padding:
                  const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
              decoration: BoxDecoration(
                color: const Color(0xFF6366F1).withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(20),
              ),
              child: Text(
                'প্রশ্ন ${currentQuestion + 1} / ${questions!.length}',
                style: const TextStyle(
                    color: Color(0xFF6366F1),
                    fontWeight: FontWeight.w600,
                    fontSize: 13),
              ),
            ),
            const SizedBox(height: 16),
            Text(question.text,
                style: const TextStyle(
                    fontSize: 22, fontWeight: FontWeight.bold)),
            const SizedBox(height: 24),
            Expanded(
              child: ListView.separated(
                itemCount: question.options.length,
                separatorBuilder: (_, _) => const SizedBox(height: 12),
                itemBuilder: (_, i) {
                  final optionIndex = optionOrder[i];
                  final isSel = selectedOption == i;
                  return Material(
                    color: isSel
                        ? const Color(0xFF6366F1)
                        : Colors.white,
                    borderRadius: BorderRadius.circular(16),
                    child: InkWell(
                      borderRadius: BorderRadius.circular(16),
                      onTap: submitted
                          ? null
                          : () =>
                              setState(() => selectedOption = i),
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 150),
                        padding: const EdgeInsets.symmetric(
                            horizontal: 16, vertical: 14),
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(
                            color: isSel
                                ? const Color(0xFF6366F1)
                                : Colors.grey.shade200,
                            width: isSel ? 2 : 1,
                          ),
                        ),
                        child: Row(
                          children: [
                            Container(
                              width: 34,
                              height: 34,
                              alignment: Alignment.center,
                              decoration: BoxDecoration(
                                shape: BoxShape.circle,
                                color: isSel
                                    ? Colors.white
                                    : const Color(0xFFF1F5F9),
                              ),
                              child: Text(
                                _letters[i],
                                style: TextStyle(
                                  fontWeight: FontWeight.bold,
                                  fontSize: 14,
                                  color: isSel
                                      ? const Color(0xFF6366F1)
                                      : Colors.grey.shade600,
                                ),
                              ),
                            ),
                            const SizedBox(width: 14),
                            Expanded(
                              child: Text(
                                question.options[optionIndex],
                                style: TextStyle(
                                  fontSize: 16,
                                  fontWeight: isSel
                                      ? FontWeight.w600
                                      : FontWeight.normal,
                                  color: isSel
                                      ? Colors.white
                                      : Colors.grey.shade800,
                                ),
                              ),
                            ),
                            if (isSel)
                              const Icon(Icons.check_circle,
                                  color: Colors.white, size: 22),
                          ],
                        ),
                      ),
                    ),
                  );
                },
              ),
            ),
            const SizedBox(height: 16),
            SizedBox(
              height: 54,
              child: submitted
                  ? FilledButton.icon(
                      onPressed: _next,
                      icon: Icon(isLast
                          ? Icons.emoji_events_outlined
                          : Icons.arrow_forward),
                      label: Text(
                        isLast ? 'ফলাফল দেখুন' : 'পরের প্রশ্ন',
                        style: const TextStyle(
                            fontSize: 16, fontWeight: FontWeight.w600),
                      ),
                      style: FilledButton.styleFrom(
                        backgroundColor: const Color(0xFF6366F1),
                        shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(16)),
                      ),
                    )
                  : FilledButton(
                      onPressed:
                          selectedOption == null ? null : _submit,
                      style: FilledButton.styleFrom(
                        backgroundColor: const Color(0xFF6366F1),
                        disabledBackgroundColor:
                            Colors.grey.shade300,
                        shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(16)),
                      ),
                      child: const Text('জমা দিন',
                          style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w600)),
                    ),
            ),
          ],
        ),
      ),
    );
  }
}

// ---------------- Result ----------------

class ResultPage extends StatelessWidget {
  final AttemptResult result;
  final String subjectName;
  final List<QuizQuestion> questions;
  final List<Map<String, dynamic>> answers;

  const ResultPage({
    super.key,
    required this.result,
    required this.subjectName,
    required this.questions,
    required this.answers,
  });

  @override
  Widget build(BuildContext context) {
    final pct = (result.score / result.total * 100).round();
    String msg;
    IconData icon;
    Color color;
    if (pct >= 80) {
      msg = 'চমৎকার!';
      icon = Icons.emoji_events;
      color = const Color(0xFF10B981);
    } else if (pct >= 50) {
      msg = 'ভালো!';
      icon = Icons.thumb_up_alt_outlined;
      color = const Color(0xFFF59E0B);
    } else {
      msg = 'আরও অনুশীলন করুন!';
      icon = Icons.menu_book_outlined;
      color = const Color(0xFFEF4444);
    }

    final answerByQid = {
      for (final a in answers) a['questionId']: a['selectedIndex'] as int
    };
    final resultByQid = {
      for (final r in result.results)
        (r as Map)['questionId']: r,
    };

    return Scaffold(
      backgroundColor: Colors.transparent,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: const Text('ফলাফল',
            style: TextStyle(fontWeight: FontWeight.bold)),
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 30),
        children: [
          Container(
            padding: const EdgeInsets.all(28),
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
                colors: [color.withValues(alpha: 0.9), color],
              ),
              borderRadius: BorderRadius.circular(24),
              boxShadow: [
                BoxShadow(
                  color: color.withValues(alpha: 0.3),
                  blurRadius: 24,
                  offset: const Offset(0, 10),
                ),
              ],
            ),
            child: Column(
              children: [
                Icon(icon, size: 64, color: Colors.white),
                const SizedBox(height: 12),
                Text(subjectName,
                    style: const TextStyle(
                        color: Colors.white70, fontSize: 15)),
                Text(msg,
                    style: const TextStyle(
                        color: Colors.white,
                        fontSize: 26,
                        fontWeight: FontWeight.bold)),
                const SizedBox(height: 8),
                Text('${result.score} / ${result.total}',
                    style: const TextStyle(
                        color: Colors.white,
                        fontSize: 40,
                        fontWeight: FontWeight.bold)),
                Text('$pct%',
                    style: const TextStyle(
                        color: Colors.white70, fontSize: 18)),
              ],
            ),
          ),
          const SizedBox(height: 24),
          const Text('উত্তর পর্যালোচনা',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
          const SizedBox(height: 12),
          ...questions.map((q) {
            final sel = answerByQid[q.id];
            final res = resultByQid[q.id];
            final correctIdx = res?['correctIndex'] as int? ?? -1;
            final isCorrect = res?['correct'] == true;
            return Container(
              margin: const EdgeInsets.only(bottom: 10),
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: Colors.grey.shade200),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Icon(
                        isCorrect
                            ? Icons.check_circle
                            : Icons.cancel,
                        size: 20,
                        color: isCorrect
                            ? const Color(0xFF10B981)
                            : const Color(0xFFEF4444),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(q.text,
                            style: const TextStyle(
                                fontWeight: FontWeight.w600,
                                fontSize: 15)),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  ...List.generate(q.options.length, (i) {
                    final isCorrectOpt = i == correctIdx;
                    final isUserPick = i == sel;
                    Color? bg;
                    if (isCorrectOpt) {
                      bg = const Color(0xFFECFDF5);
                    } else if (isUserPick && !isCorrectOpt) {
                      bg = const Color(0xFFFEF2F2);
                    }
                    return Container(
                      margin: const EdgeInsets.only(bottom: 6),
                      padding: const EdgeInsets.symmetric(
                          horizontal: 12, vertical: 8),
                      decoration: BoxDecoration(
                        color: bg ?? Colors.grey.shade50,
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Row(
                        children: [
                          Icon(
                            isCorrectOpt
                                ? Icons.check_circle
                                : isUserPick
                                    ? Icons.cancel
                                    : Icons.circle_outlined,
                            size: 16,
                            color: isCorrectOpt
                                ? const Color(0xFF10B981)
                                : isUserPick
                                    ? const Color(0xFFEF4444)
                                    : Colors.grey.shade400,
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(q.options[i],
                                style: TextStyle(
                                    fontSize: 14,
                                    color: isCorrectOpt
                                        ? const Color(0xFF065F46)
                                        : isUserPick
                                            ? const Color(0xFF991B1B)
                                            : Colors.grey.shade700)),
                          ),
                        ],
                      ),
                    );
                  }),
                ],
              ),
            );
          }),
          const SizedBox(height: 16),
          SizedBox(
            height: 54,
            child: FilledButton.icon(
              onPressed: () =>
                  Navigator.of(context).popUntil((r) => r.isFirst),
              icon: const Icon(Icons.arrow_back),
              label: const Text('বিষয় তালিকায় ফিরে যান',
                  style: TextStyle(
                      fontSize: 16, fontWeight: FontWeight.w600)),
              style: FilledButton.styleFrom(
                backgroundColor: const Color(0xFF6366F1),
                shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(16)),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
