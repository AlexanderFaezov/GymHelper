import 'workout_model.dart';

class PresetSetModel {
  final String id;
  int setNumber;
  double weight;
  int reps;
  SetType setType;

  PresetSetModel({
    required this.id,
    required this.setNumber,
    this.weight = 0,
    this.reps = 10,
    this.setType = SetType.working,
  });

  factory PresetSetModel.fromJson(Map<String, dynamic> json) {
    return PresetSetModel(
      id: json['id'] as String? ?? DateTime.now().millisecondsSinceEpoch.toString(),
      setNumber: json['setNumber'] as int? ?? 1,
      weight: (json['weight'] as num?)?.toDouble() ?? 0,
      reps: json['reps'] as int? ?? 10,
      setType: _parseSetType(json['setType'] as String?),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'setNumber': setNumber,
      'weight': weight,
      'reps': reps,
      'setType': setType.name.toUpperCase(),
    };
  }

  static SetType _parseSetType(String? type) {
    switch (type?.toUpperCase()) {
      case 'WARMUP':
        return SetType.warmup;
      case 'FAILURE':
        return SetType.failure;
      case 'DROP':
        return SetType.drop;
      default:
        return SetType.working;
    }
  }

  WorkoutSetModel toWorkoutSet() {
    return WorkoutSetModel(
      id: 'ws_${DateTime.now().microsecondsSinceEpoch}_$id',
      setNumber: setNumber,
      weight: weight > 0 ? weight : null,
      reps: reps > 0 ? reps : null,
      setType: setType,
      previousInfo: weight > 0 ? '${weight.toStringAsFixed(weight % 1 == 0 ? 0 : 1)} кг × $reps' : '$reps повторений',
    );
  }
}

class PresetExerciseModel {
  final String id;
  final String exerciseId;
  final String name;
  final String? equipment;
  final String? muscle;
  int orderIndex;
  List<PresetSetModel> sets;

  PresetExerciseModel({
    required this.id,
    required this.exerciseId,
    required this.name,
    this.equipment,
    this.muscle,
    required this.orderIndex,
    required this.sets,
  });

  factory PresetExerciseModel.fromJson(Map<String, dynamic> json) {
    final setsList = (json['sets'] as List<dynamic>?)
            ?.map((s) => PresetSetModel.fromJson(s as Map<String, dynamic>))
            .toList() ??
        [];

    return PresetExerciseModel(
      id: json['id'] as String? ?? '',
      exerciseId: json['exerciseId'] as String? ?? '',
      name: json['name'] as String? ?? 'Упражнение',
      equipment: json['equipment'] as String?,
      muscle: json['muscle'] as String?,
      orderIndex: json['orderIndex'] as int? ?? 0,
      sets: setsList,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'exerciseId': exerciseId,
      'name': name,
      'equipment': equipment,
      'muscle': muscle,
      'orderIndex': orderIndex,
      'sets': sets.map((s) => s.toJson()).toList(),
    };
  }

  WorkoutExerciseModel toWorkoutExercise() {
    return WorkoutExerciseModel(
      id: 'we_${DateTime.now().microsecondsSinceEpoch}_$id',
      exerciseId: exerciseId,
      name: name,
      emoji: '🏋️',
      equipment: equipment,
      muscle: muscle,
      orderIndex: orderIndex,
      sets: sets.map((s) => s.toWorkoutSet()).toList(),
    );
  }
}

class WorkoutPresetModel {
  final String id;
  String name;
  final DateTime createdAt;
  List<PresetExerciseModel> exercises;

  WorkoutPresetModel({
    required this.id,
    required this.name,
    required this.createdAt,
    required this.exercises,
  });

  factory WorkoutPresetModel.fromJson(Map<String, dynamic> json) {
    final exList = (json['exercises'] as List<dynamic>?)
            ?.map((e) => PresetExerciseModel.fromJson(e as Map<String, dynamic>))
            .toList() ??
        [];

    return WorkoutPresetModel(
      id: json['id'] as String? ?? '',
      name: json['name'] as String? ?? 'Пресеет тренировки',
      createdAt: json['createdAt'] != null
          ? DateTime.tryParse(json['createdAt'] as String) ?? DateTime.now()
          : DateTime.now(),
      exercises: exList,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'createdAt': createdAt.toIso8601String(),
      'exercises': exercises.map((e) => e.toJson()).toList(),
    };
  }
}
