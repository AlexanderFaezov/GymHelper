import 'package:dio/dio.dart';
import 'package:pulseup/core/api/api_client.dart';
import 'package:pulseup/core/api/api_endpoints.dart';
import 'workout_model.dart';

class WorkoutRepository {
  final ApiClient _apiClient = ApiClient();

  Future<WorkoutModel> startWorkout({String? name, String? programDayId}) async {
    try {
      final response = await _apiClient.dio.post(
        ApiEndpoints.workouts,
        data: {
          'name': name ?? 'Тренировка',
          if (programDayId != null) 'programDayId': programDayId,
        },
      );
      return WorkoutModel.fromJson(response.data as Map<String, dynamic>);
    } catch (_) {
      // Fallback for standalone / demo mode
      return WorkoutModel(
        id: 'local_${DateTime.now().millisecondsSinceEpoch}',
        userId: 'current_user',
        name: name ?? 'Тренировка',
        startedAt: DateTime.now(),
        exercises: [],
      );
    }
  }

  Future<WorkoutModel?> getActiveWorkout() async {
    try {
      final response = await _apiClient.dio.get(ApiEndpoints.activeWorkout);
      if (response.data != null) {
        return WorkoutModel.fromJson(response.data as Map<String, dynamic>);
      }
      return null;
    } catch (_) {
      return null;
    }
  }

  Future<WorkoutExerciseModel?> addExerciseToWorkout({
    required String workoutId,
    required String exerciseId,
    int orderIndex = 0,
  }) async {
    try {
      final response = await _apiClient.dio.post(
        '${ApiEndpoints.workouts}/$workoutId/exercises',
        data: {
          'exerciseId': exerciseId,
          'orderIndex': orderIndex,
        },
      );
      return WorkoutExerciseModel.fromJson(response.data as Map<String, dynamic>);
    } catch (_) {
      return null;
    }
  }

  Future<WorkoutSetModel?> addSetToExercise({
    required String workoutId,
    required String workoutExerciseId,
    required int setNumber,
    double? weight,
    int? reps,
    SetType setType = SetType.working,
  }) async {
    try {
      final response = await _apiClient.dio.post(
        '${ApiEndpoints.workouts}/$workoutId/exercises/$workoutExerciseId/sets',
        data: {
          'setNumber': setNumber,
          if (weight != null) 'weight': weight,
          if (reps != null) 'reps': reps,
          'setType': setType.name.toUpperCase(),
        },
      );
      return WorkoutSetModel.fromJson(response.data as Map<String, dynamic>);
    } catch (_) {
      return null;
    }
  }

  Future<bool> deleteSet({required String setId}) async {
    try {
      await _apiClient.dio.delete('${ApiEndpoints.workouts}/sets/$setId');
      return true;
    } catch (_) {
      return false;
    }
  }

  Future<Map<String, dynamic>?> finishWorkout({
    required String workoutId,
    String? notes,
  }) async {
    try {
      final response = await _apiClient.dio.post(
        '${ApiEndpoints.workouts}/$workoutId/finish',
        data: {
          if (notes != null) 'notes': notes,
        },
      );
      return response.data as Map<String, dynamic>?;
    } catch (_) {
      return null;
    }
  }

  Future<Map<String, dynamic>?> getLastExerciseStats(String exerciseId) async {
    try {
      final response = await _apiClient.dio.get('${ApiEndpoints.exercises}/$exerciseId/last');
      return response.data as Map<String, dynamic>?;
    } catch (_) {
      return null;
    }
  }
}
