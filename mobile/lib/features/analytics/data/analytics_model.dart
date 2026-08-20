class VolumeDataPoint {
  final String date;
  final double volume; // total kg lifted

  VolumeDataPoint({required this.date, required this.volume});

  factory VolumeDataPoint.fromJson(Map<String, dynamic> json) {
    return VolumeDataPoint(
      date: json['date'] as String? ?? '',
      volume: (json['volume'] as num?)?.toDouble() ?? 0.0,
    );
  }
}

class BodyWeightDataPoint {
  final String date;
  final double weight;

  BodyWeightDataPoint({required this.date, required this.weight});

  factory BodyWeightDataPoint.fromJson(Map<String, dynamic> json) {
    return BodyWeightDataPoint(
      date: json['date'] as String? ?? '',
      weight: (json['weight'] as num?)?.toDouble() ?? 0.0,
    );
  }
}

class PersonalRecordModel {
  final String id;
  final String exerciseName;
  final double maxWeight;
  final int maxReps;
  final double estimated1RM;
  final DateTime achievedAt;

  PersonalRecordModel({
    required this.id,
    required this.exerciseName,
    required this.maxWeight,
    required this.maxReps,
    required this.estimated1RM,
    required this.achievedAt,
  });

  factory PersonalRecordModel.fromJson(Map<String, dynamic> json) {
    final ex = json['exercise'] as Map<String, dynamic>?;
    return PersonalRecordModel(
      id: json['id'] as String? ?? '',
      exerciseName: ex?['name'] as String? ?? (json['exerciseName'] as String? ?? 'Упражнение'),
      maxWeight: (json['maxWeight'] as num?)?.toDouble() ?? 0.0,
      maxReps: json['maxReps'] as int? ?? 1,
      estimated1RM: (json['estimated1RM'] as num?)?.toDouble() ??
          (json['maxWeight'] as num?)?.toDouble() ??
          0.0,
      achievedAt: json['achievedAt'] != null
          ? DateTime.tryParse(json['achievedAt'] as String) ?? DateTime.now()
          : DateTime.now(),
    );
  }
}

class AnalyticsSummaryModel {
  final int totalWorkouts;
  final int monthlyWorkouts;
  final double totalVolumeKg;
  final int currentStreak;
  final int totalMinutes;
  final List<VolumeDataPoint> volumeHistory;
  final List<BodyWeightDataPoint> weightHistory;
  final List<PersonalRecordModel> records;

  AnalyticsSummaryModel({
    required this.totalWorkouts,
    required this.monthlyWorkouts,
    required this.totalVolumeKg,
    required this.currentStreak,
    required this.totalMinutes,
    required this.volumeHistory,
    required this.weightHistory,
    required this.records,
  });
}
