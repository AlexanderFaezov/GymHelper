import 'package:dio/dio.dart';
import '../../../core/api/api_client.dart';
import '../../../core/api/api_endpoints.dart';
import '../../../core/storage/local_storage.dart';

class AuthRepository {
  final Dio _dio = ApiClient().dio;

  Future<Map<String, dynamic>> login({
    required String username,
    required String password,
  }) async {
    try {
      final response = await _dio.post(
        ApiEndpoints.login,
        data: {
          'username': username,
          'password': password,
        },
      );

      final data = response.data;
      final tokens = data['tokens'];
      final user = data['user'];

      await LocalStorage.saveTokens(
        accessToken: tokens['accessToken'],
        refreshToken: tokens['refreshToken'],
      );

      await LocalStorage.saveUserData(
        username: user['username'],
        displayName: user['displayName'],
      );

      return data;
    } on DioException catch (e) {
      final message = e.response?.data?['message'] ?? 'Ошибка входа';
      throw Exception(message is List ? message.join(', ') : message);
    }
  }

  Future<Map<String, dynamic>> register({
    required String username,
    required String displayName,
    required String password,
    required String inviteCode,
  }) async {
    try {
      final response = await _dio.post(
        ApiEndpoints.register,
        data: {
          'username': username,
          'displayName': displayName,
          'password': password,
          'inviteCode': inviteCode,
        },
      );

      final data = response.data;
      final tokens = data['tokens'];
      final user = data['user'];

      await LocalStorage.saveTokens(
        accessToken: tokens['accessToken'],
        refreshToken: tokens['refreshToken'],
      );

      await LocalStorage.saveUserData(
        username: user['username'],
        displayName: user['displayName'],
      );

      return data;
    } on DioException catch (e) {
      final message = e.response?.data?['message'] ?? 'Ошибка регистрации';
      throw Exception(message is List ? message.join(', ') : message);
    }
  }

  Future<void> logout() async {
    await LocalStorage.clearAll();
  }

  Future<bool> isAuthenticated() async {
    final token = await LocalStorage.getAccessToken();
    return token != null && token.isNotEmpty;
  }
}
