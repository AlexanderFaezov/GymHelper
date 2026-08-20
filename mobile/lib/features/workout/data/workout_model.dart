enum SetType {
  working,
  warmup,
  failure,
  drop,
}

enum GroupType {
  normal,
  superset,
  dropset,
  circuit,
}

class WorkoutSetModel {
  final String id;
  int setNumber;
  double? weight;
  int? reps;
  int? durationSeconds;
  bool isCompleted;
  SetType setType;
  double? rpe;
  String? previousInfo; // e.g. "80 кг × 10"

  WorkoutSetModel({
    required this.id,
    required this.setNumber,
    this.weight,
    this.reps,
    this.durationSeconds,
    this.isCompleted = false,
    this.setType = SetType.working,
    this.rpe,
    this.previousInfo,
  });

  factory WorkoutSetModel.fromJson(Map<String, dynamic> json) {
    return WorkoutSetModel(
      id: json['id'] as String? ?? '',
      setNumber: json['setNumber'] as int? ?? 1,
      weight: (json['weight'] as num?)?.toDouble(),
      reps: json['reps'] as int?,
      durationSeconds: json['durationSeconds'] as int?,
      isCompleted: json['isCompleted'] as bool? ?? false,
      setType: _parseSetType(json['setType'] as String?),
      rpe: (json['rpe'] as num?)?.toDouble(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'setNumber': setNumber,
      'weight': weight,
      'reps': reps,
      'durationSeconds': durationSeconds,
      'isCompleted': isCompleted,
      'setType': setType.name.toUpperCase(),
      'rpe': rpe,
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
}

class WorkoutExerciseModel {
  final String id;
  final String exerciseId;
  final String name;
  final String? emoji;
  final String? equipment;
  final String? muscle;
  int orderIndex;
  GroupType groupType;
  String? groupId;
  List<WorkoutSetModel> sets;
  bool isCollapsed;

  WorkoutExerciseModel({
    required this.id,
    required this.exerciseId,
    required this.name,
    this.emoji,
    this.equipment,
    this.muscle,
    required this.orderIndex,
    this.groupType = GroupType.normal,
    this.groupId,
    required this.sets,
    this.isCollapsed = false,
  });

  factory WorkoutExerciseModel.fromJson(Map<String, dynamic> json) {
    final exerciseObj = json['exercise'] as Map<String, dynamic>?;
    final setsList = (json['sets'] as List<dynamic>?)
            ?.map((s) => WorkoutSetModel.fromJson(s as Map<String, dynamic>))
            .toList() ??
        [];

    return WorkoutExerciseModel(
      id: json['id'] as String? ?? '',
      exerciseId: json['exerciseId'] as String? ?? (exerciseObj?['id'] as String? ?? ''),
      name: exerciseObj?['name'] as String? ?? 'Упражнение',
      emoji: '🏋️',
      equipment: exerciseObj?['equipment'] as String?,
      muscle: exerciseObj?['muscle'] as String?,
      orderIndex: json['orderIndex'] as int? ?? 0,
      groupType: _parseGroupType(json['groupType'] as String?),
      groupId: json['groupId'] as String?,
      sets: setsList,
    );
  }

  static GroupType _parseGroupType(String? type) {
    switch (type?.toUpperCase()) {
      case 'SUPERSET':
        return GroupType.superset;
      case 'DROPSET':
        return GroupType.dropset;
      case 'CIRCUIT':
        return GroupType.circuit;
      default:
        return GroupType.normal;
    }
  }
}

class WorkoutModel {
  final String id;
  final String userId;
  final String name;
  final DateTime startedAt;
  DateTime? finishedAt;
  int? durationSeconds;
  double? totalVolume;
  String status;
  List<WorkoutExerciseModel> exercises;

  WorkoutModel({
    required this.id,
    required this.userId,
    required this.name,
    required this.startedAt,
    this.finishedAt,
    this.durationSeconds,
    this.totalVolume,
    this.status = 'ACTIVE',
    required this.exercises,
  });

  factory WorkoutModel.fromJson(Map<String, dynamic> json) {
    final exList = (json['exercises'] as List<dynamic>?)
            ?.map((e) => WorkoutExerciseModel.fromJson(e as Map<String, dynamic>))
            .toList() ??
        [];

    return WorkoutModel(
      id: json['id'] as String? ?? '',
      userId: json['userId'] as String? ?? '',
      name: json['name'] as String? ?? 'Тренировка',
      startedAt: json['startedAt'] != null
          ? DateTime.tryParse(json['startedAt'] as String) ?? DateTime.now()
          : DateTime.now(),
      finishedAt: json['finishedAt'] != null
          ? DateTime.tryParse(json['finishedAt'] as String)
          : null,
      durationSeconds: json['durationSeconds'] as int?,
      totalVolume: (json['totalVolume'] as num?)?.toDouble(),
      status: json['status'] as String? ?? 'ACTIVE',
      exercises: exList,
    );
  }
}
