import 'package:dio/dio.dart';
import 'package:pulseup/core/api/api_client.dart';
import 'package:pulseup/core/api/api_endpoints.dart';
import 'exercise_model.dart';

class ExercisesRepository {
  final Dio _dio = ApiClient().dio;

  Future<List<ExerciseModel>> getExercises({
    String? search,
    String? muscleGroup,
    String? equipment,
    String? difficulty,
  }) async {
    try {
      final response = await _dio.get(
        ApiEndpoints.exercises,
        queryParameters: {
          if (search != null && search.isNotEmpty) 'search': search,
          if (muscleGroup != null && muscleGroup != 'all') 'muscleGroup': muscleGroup,
          if (equipment != null && equipment != 'all') 'equipment': equipment,
          if (difficulty != null && difficulty != 'all') 'difficulty': difficulty,
          'limit': 100,
        },
      );

      final List<dynamic> list = response.data['data'] ?? [];
      return list.map((json) => ExerciseModel.fromJson(json)).toList();
    } on DioException catch (e) {
      throw Exception(e.response?.data?['message'] ?? 'Ошибка загрузки упражнений');
    }
  }

  Future<List<Map<String, dynamic>>> getMuscleGroups() async {
    try {
      final response = await _dio.get(ApiEndpoints.muscles);
      return List<Map<String, dynamic>>.from(response.data);
    } catch (_) {
      return [];
    }
  }

  Future<ExerciseModel> getExerciseById(String id) async {
    try {
      final response = await _dio.get('${ApiEndpoints.exercises}/$id');
      return ExerciseModel.fromJson(response.data);
    } on DioException catch (e) {
      throw Exception(e.response?.data?['message'] ?? 'Ошибка загрузки упражнения');
    }
  }
}
