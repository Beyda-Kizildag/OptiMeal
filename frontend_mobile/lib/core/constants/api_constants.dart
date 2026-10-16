import 'dart:io' show Platform;
import 'package:flutter/foundation.dart' show kIsWeb;

class ApiConstants {
  // LÜTFEN DİKKAT: Gerçek bir telefonla (fiziksel cihaz) test yapıyorsanız,
  // bilgisayarınızın Wi-Fi IPv4 adresini aşağıya yazmalısınız.
  // Telefon ve bilgisayar aynı Wi-Fi'da olmalıdır.
  // Not: WSL/Hyper-V sanal adaptörünün adresi (172.x.x.x) host-only'dir,
  // telefondan erişilemez. 'ipconfig' çıktısındaki Wi-Fi IPv4 adresini kullanın.
  static const String _physicalDeviceIp = 'http://10.35.110.41:3000';

  // Fiziksel cihazda çalıştırmak için:
  //   flutter run --dart-define=PHYSICAL_DEVICE=true
  static const bool _usePhysicalDevice =
      bool.fromEnvironment('PHYSICAL_DEVICE');

  static String get baseUrl {
    if (kIsWeb) {
      return 'http://localhost:3000';
    }
    if (_usePhysicalDevice) {
      return _physicalDeviceIp;
    }
    // Emülatör: 10.0.2.2 emülatörden ana makinenin localhost'una yönlenir.
    if (Platform.isAndroid) {
      return 'http://10.0.2.2:3000';
    }
    return 'http://localhost:3000';
  }
}
