class ExerciseModel {
  final String id;
  final String name;
  final String? description;
  final String? technique;
  final String? videoUrl;
  final String? imageUrl;
  final String difficulty;
  final String exerciseType;
  final String equipment;
  final bool isSystem;
  final List<String> primaryMuscles;
  final List<String> secondaryMuscles;

  ExerciseModel({
    required this.id,
    required this.name,
    this.description,
    this.technique,
    this.videoUrl,
    this.imageUrl,
    required this.difficulty,
    required this.exerciseType,
    required this.equipment,
    required this.isSystem,
    this.primaryMuscles = const [],
    this.secondaryMuscles = const [],
  });

  factory ExerciseModel.fromJson(Map<String, dynamic> json) {
    final musclesList = json['muscles'] as List<dynamic>? ?? [];
    final primary = <String>[];
    final secondary = <String>[];

    for (final m in musclesList) {
      final name = m['muscleGroup']?['name'] ?? '';
      final role = m['role'] ?? 'PRIMARY';
      if (role == 'PRIMARY') {
        primary.add(name);
      } else {
        secondary.add(name);
      }
    }

    return ExerciseModel(
      id: json['id'] ?? '',
      name: json['name'] ?? '',
      description: json['description'],
      technique: json['technique'],
      videoUrl: json['videoUrl'],
      imageUrl: json['imageUrl'],
      difficulty: json['difficulty'] ?? 'MEDIUM',
      exerciseType: json['exerciseType'] ?? 'STRENGTH',
      equipment: json['equipment'] ?? 'BODYWEIGHT',
      isSystem: json['isSystem'] ?? true,
      primaryMuscles: primary,
      secondaryMuscles: secondary,
    );
  }

  String get equipmentName {
    switch (equipment) {
      case 'BARBELL':
        return 'Штанга';
      case 'DUMBBELL':
        return 'Гантели';
      case 'MACHINE':
        return 'Тренажёр';
      case 'CABLE':
        return 'Блок';
      case 'BODYWEIGHT':
        return 'Свой вес';
      case 'KETTLEBELL':
        return 'Гиря';
      case 'RESISTANCE_BAND':
        return 'Резинка';
      default:
        return equipment;
    }
  }

  String get muscleName {
    if (primaryMuscles.isNotEmpty) {
      return primaryMuscles.first;
    }
    return 'Все мышцы';
  }

  String get emoji {
    switch (equipment) {
      case 'BARBELL':
        return '🏋️';
      case 'DUMBBELL':
        return '🏋️‍♂️';
      case 'MACHINE':
        return '🤖';
      case 'CABLE':
        return '⛓️';
      case 'BODYWEIGHT':
        return '🤸';
      default:
        return '💪';
    }
  }

  String get difficultyName {
    switch (difficulty) {
      case 'EASY':
        return 'Лёгкий';
      case 'MEDIUM':
        return 'Средний';
      case 'HARD':
        return 'Сложный';
      default:
        return difficulty;
    }
  }
}
