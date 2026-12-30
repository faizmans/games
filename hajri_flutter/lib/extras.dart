import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:qr_flutter/qr_flutter.dart';
import 'package:share_plus/share_plus.dart';
import 'package:url_launcher/url_launcher.dart';

import 'main.dart';
import 'rules.dart';
import 'screens.dart';

Future<void> openWhatsApp(String phone, String text) =>
    launchUrl(waLink(phone, text), mode: LaunchMode.externalApplication);

/// A QR request or a receipt that can be shared as a picture.
class ShareCard extends StatelessWidget {
  ShareCard({super.key, required this.lines, required this.text, this.qr});
  final List<String> lines;
  final String text;
  final String? qr;
  final _key = GlobalKey();

  Future<void> share() async {
    final box =
        _key.currentContext!.findRenderObject() as RenderRepaintBoundary;
    final image = await box.toImage(pixelRatio: 3);
    final bytes = await image.toByteData(format: ui.ImageByteFormat.png);
    await Share.shareXFiles(
      [XFile.fromData(bytes!.buffer.asUint8List(), mimeType: 'image/png')],
      text: text,
      fileNameOverrides: ['hajri.png'],
    );
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(),
    body: Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: RepaintBoundary(
          key: _key,
          child: Container(
            color: Colors.white,
            padding: const EdgeInsets.all(24),
            constraints: const BoxConstraints(maxWidth: 380),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                for (var i = 0; i < lines.length; i++)
                  Padding(
                    padding: const EdgeInsets.all(4),
                    child: Text(
                      lines[i],
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        color: ink,
                        fontSize: i == 1 ? 40 : 16,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                if (qr != null)
                  QrImageView(
                    data: qr!,
                    size: 240,
                    backgroundColor: Colors.white,
                  ),
              ],
            ),
          ),
        ),
      ),
    ),
    bottomNavigationBar: SafeArea(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: FilledButton(onPressed: share, child: const Text('Share')),
      ),
    ),
  );
}

class Settings extends ConsumerStatefulWidget {
  const Settings({super.key});
  @override
  ConsumerState<Settings> createState() => _SettingsState();
}

class _SettingsState extends ConsumerState<Settings> {
  @override
  Widget build(BuildContext context) {
    final s = ref.watch(store);
    return Scaffold(
      appBar: AppBar(title: const Text('Settings')),
      body: ListView(
        padding: const EdgeInsets.all(12),
        children: [
          Card(
            child: ListTile(
              title: const Text('UPI details'),
              subtitle: Text('${s.db['upi']}\n${s.db['payee']}'),
              trailing: const Icon(Icons.edit),
              onTap: () async {
                final v = await ask(context, 'UPI details', [
                  'UPI ID',
                  'Payee name',
                ]);
                if (v == null || !context.mounted) return;
                if (!v[0].contains('@') || v[1].trim().isEmpty)
                  return done(context, s, 'Enter a UPI ID and name');
                s.db['upi'] = v[0].trim();
                s.db['payee'] = v[1].trim();
                await done(
                  context,
                  s,
                  null,
                  'Changed UPI details to ${v[0]}, ${v[1]}',
                );
              },
            ),
          ),
          Card(
            child: ListTile(
              title: const Text('Log out'),
              trailing: const Icon(Icons.logout),
              onTap: s.logout,
            ),
          ),
        ],
      ),
    );
  }
}
