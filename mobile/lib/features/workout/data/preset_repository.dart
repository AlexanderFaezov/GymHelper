import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import 'preset_model.dart';

class PresetRepository {
  static const String _presetsStorageKey = 'workout_presets_v1';

  Future<List<WorkoutPresetModel>> getPresets() async {
    final prefs = await SharedPreferences.getInstance();
    final jsonString = prefs.getString(_presetsStorageKey);

    if (jsonString == null || jsonString.isEmpty) {
      final defaultPresets = _getDefaultPresets();
      await saveAllPresets(defaultPresets);
      return defaultPresets;
    }

    try {
      final List<dynamic> jsonList = jsonDecode(jsonString);
      return jsonList
          .map((item) => WorkoutPresetModel.fromJson(item as Map<String, dynamic>))
          .toList();
    } catch (_) {
      final defaultPresets = _getDefaultPresets();
      await saveAllPresets(defaultPresets);
      return defaultPresets;
    }
  }

  Future<void> saveAllPresets(List<WorkoutPresetModel> presets) async {
    final prefs = await SharedPreferences.getInstance();
    final jsonList = presets.map((p) => p.toJson()).toList();
    await prefs.setString(_presetsStorageKey, jsonEncode(jsonList));
  }

  Future<void> savePreset(WorkoutPresetModel preset) async {
    final presets = await getPresets();
    final index = presets.indexWhere((p) => p.id == preset.id);

    if (index >= 0) {
      presets[index] = preset;
    } else {
      presets.insert(0, preset);
    }

    await saveAllPresets(presets);
  }

  Future<void> deletePreset(String presetId) async {
    final presets = await getPresets();
    presets.removeWhere((p) => p.id == presetId);
    await saveAllPresets(presets);
  }

  List<WorkoutPresetModel> _getDefaultPresets() {
    return [
      WorkoutPresetModel(
        id: 'preset_push_day',
        name: 'Push Day (Грудь, Плечи, Трицепс)',
        createdAt: DateTime.now(),
        exercises: [
          PresetExerciseModel(
            id: 'pe_1',
            exerciseId: 'ex_1',
            name: 'Жим штанги лёжа',
            equipment: 'Штанга',
            muscle: 'Грудь',
            orderIndex: 0,
            sets: [
              PresetSetModel(id: 'ps_1_1', setNumber: 1, weight: 80, reps: 10),
              PresetSetModel(id: 'ps_1_2', setNumber: 2, weight: 80, reps: 10),
              PresetSetModel(id: 'ps_1_3', setNumber: 3, weight: 85, reps: 8),
            ],
          ),
          PresetExerciseModel(
            id: 'pe_2',
            exerciseId: 'ex_2',
            name: 'Жим гантелей на наклонной',
            equipment: 'Гантели',
            muscle: 'Грудь',
            orderIndex: 1,
            sets: [
              PresetSetModel(id: 'ps_2_1', setNumber: 1, weight: 28, reps: 10),
              PresetSetModel(id: 'ps_2_2', setNumber: 2, weight: 28, reps: 10),
              PresetSetModel(id: 'ps_2_3', setNumber: 3, weight: 28, reps: 8),
            ],
          ),
          PresetExerciseModel(
            id: 'pe_3',
            exerciseId: 'ex_3',
            name: 'Армейский жим стоя',
            equipment: 'Штанга',
            muscle: 'Плечи',
            orderIndex: 2,
            sets: [
              PresetSetModel(id: 'ps_3_1', setNumber: 1, weight: 45, reps: 10),
              PresetSetModel(id: 'ps_3_2', setNumber: 2, weight: 50, reps: 8),
            ],
          ),
        ],
      ),
      WorkoutPresetModel(
        id: 'preset_pull_day',
        name: 'Pull Day (Спина и Бицепс)',
        createdAt: DateTime.now(),
        exercises: [
          PresetExerciseModel(
            id: 'pe_4',
            exerciseId: 'ex_4',
            name: 'Подтягивания широким хватом',
            equipment: 'Собственный вес',
            muscle: 'Спина',
            orderIndex: 0,
            sets: [
              PresetSetModel(id: 'ps_4_1', setNumber: 1, weight: 0, reps: 12),
              PresetSetModel(id: 'ps_4_2', setNumber: 2, weight: 0, reps: 10),
              PresetSetModel(id: 'ps_4_3', setNumber: 3, weight: 0, reps: 8),
            ],
          ),
          PresetExerciseModel(
            id: 'pe_5',
            exerciseId: 'ex_5',
            name: 'Тяга штанги в наклоне',
            equipment: 'Штанга',
            muscle: 'Спина',
            orderIndex: 1,
            sets: [
              PresetSetModel(id: 'ps_5_1', setNumber: 1, weight: 65, reps: 10),
              PresetSetModel(id: 'ps_5_2', setNumber: 2, weight: 70, reps: 8),
            ],
          ),
        ],
      ),
    ];
  }
}
