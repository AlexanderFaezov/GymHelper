import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:pulseup/core/theme/app_colors.dart';
import 'package:pulseup/core/theme/glass_colors.dart';
import 'package:pulseup/shared/widgets/glass_card.dart';
import '../data/exercise_model.dart';
import '../data/exercises_repository.dart';
import 'exercise_detail_screen.dart';

class ExercisesScreen extends StatefulWidget {
  const ExercisesScreen({super.key});

  @override
  State<ExercisesScreen> createState() => _ExercisesScreenState();
}

class _ExercisesScreenState extends State<ExercisesScreen> {
  final ExercisesRepository _repository = ExercisesRepository();
  final TextEditingController _searchController = TextEditingController();

  List<ExerciseModel> _exercises = [];
  bool _isLoading = true;
  String _selectedMuscle = 'all';

  final List<Map<String, String>> _muscleFilters = [
    {'id': 'all', 'name': 'Все'},
    {'id': 'chest', 'name': 'Грудь'},
    {'id': 'lats', 'name': 'Спина'},
    {'id': 'quads', 'name': 'Ноги'},
    {'id': 'front-delts', 'name': 'Плечи'},
    {'id': 'biceps', 'name': 'Бицепс'},
    {'id': 'triceps', 'name': 'Трицепс'},
    {'id': 'abs', 'name': 'Пресс'},
  ];

  @override
  void initState() {
    super.initState();
    _loadExercises();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _loadExercises() async {
    setState(() {
      _isLoading = true;
    });

    try {
      final list = await _repository.getExercises(
        search: _searchController.text.trim(),
        muscleGroup: _selectedMuscle == 'all' ? null : _selectedMuscle,
      );

      setState(() {
        _exercises = list;
        _isLoading = false;
      });
    } catch (_) {
      setState(() {
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text(
          'Каталог упражнений',
          style: TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.w700,
            color: AppColors.textPrimary,
          ),
        ),
      ),
      body: SafeArea(
        child: Column(
          children: [
            // Search — glass style
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
              child: ClipRRect(
                borderRadius: BorderRadius.circular(GlassColors.radiusSmall),
                child: BackdropFilter(
                  filter: ImageFilter.blur(sigmaX: 12, sigmaY: 12),
                  child: Container(
                    decoration: BoxDecoration(
                      color: GlassColors.glassBackground,
                      borderRadius: BorderRadius.circular(GlassColors.radiusSmall),
                      border: Border.all(color: GlassColors.glassBorderMedium),
                    ),
                    child: TextField(
                      controller: _searchController,
                      onChanged: (_) => _loadExercises(),
                      style: const TextStyle(color: AppColors.textPrimary, fontSize: 15),
                      decoration: const InputDecoration(
                        hintText: 'Поиск упражнений...',
                        hintStyle: TextStyle(color: AppColors.textTertiary),
                        prefixIcon: Icon(Icons.search_rounded, color: AppColors.textSecondary),
                        border: InputBorder.none,
                        contentPadding: EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                      ),
                    ),
                  ),
                ),
              ),
            ),

            // Filter chips — glass pills
            SizedBox(
              height: 48,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 4),
                itemCount: _muscleFilters.length,
                separatorBuilder: (_, __) => const SizedBox(width: 8),
                itemBuilder: (context, index) {
                  final filter = _muscleFilters[index];
                  final isSelected = _selectedMuscle == filter['id'];
                  return GestureDetector(
                    onTap: () {
                      setState(() {
                        _selectedMuscle = filter['id']!;
                      });
                      _loadExercises();
                    },
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 200),
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                      decoration: BoxDecoration(
                        color: isSelected
                            ? AppColors.primary.withOpacity(0.85)
                            : GlassColors.glassBackground,
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(
                          color: isSelected
                              ? AppColors.primary
                              : GlassColors.glassBorderSubtle,
                        ),
                      ),
                      child: Center(
                        child: Text(
                          filter['name']!,
                          style: TextStyle(
                            color: isSelected ? AppColors.textOnAccent : AppColors.textSecondary,
                            fontWeight: isSelected ? FontWeight.w600 : FontWeight.w500,
                            fontSize: 13,
                          ),
                        ),
                      ),
                    ),
                  );
                },
              ),
            ),
            const SizedBox(height: 8),

            // Exercise List
            Expanded(
              child: _isLoading
                  ? const Center(
                      child: CircularProgressIndicator(color: AppColors.primary),
                    )
                  : _exercises.isEmpty
                      ? const Center(
                          child: Text(
                            'Упражнения не найдены',
                            style: TextStyle(color: AppColors.textSecondary),
                          ),
                        )
                      : ListView.separated(
                          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                          itemCount: _exercises.length,
                          separatorBuilder: (_, __) => const SizedBox(height: 10),
                          itemBuilder: (context, index) {
                            final ex = _exercises[index];
                            return _buildExerciseCard(ex);
                          },
                        ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildExerciseCard(ExerciseModel ex) {
    return GlassCard(
      onTap: () {
        Navigator.of(context).push(
          MaterialPageRoute(
            builder: (_) => ExerciseDetailScreen(exerciseId: ex.id),
          ),
        );
      },
      padding: const EdgeInsets.all(14),
      child: Row(
        children: [
          // Exercise icon
          Container(
            width: 48,
            height: 48,
            decoration: BoxDecoration(
              color: AppColors.primary.withOpacity(0.1),
              borderRadius: BorderRadius.circular(14),
            ),
            child: const Center(
              child: Icon(
                Icons.fitness_center_rounded,
                color: AppColors.primary,
                size: 22,
              ),
            ),
          ),
          const SizedBox(width: 14),

          // Name & Target Muscles
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  ex.name,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    color: AppColors.textPrimary,
                    fontWeight: FontWeight.w600,
                    fontSize: 15,
                  ),
                ),
                const SizedBox(height: 4),
                Row(
                  children: [
                    Text(
                      ex.primaryMuscles.isNotEmpty ? ex.primaryMuscles.first : 'Все мышцы',
                      style: const TextStyle(
                        color: AppColors.textSecondary,
                        fontSize: 12,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Container(
                      width: 4,
                      height: 4,
                      decoration: const BoxDecoration(
                        shape: BoxShape.circle,
                        color: AppColors.textTertiary,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Text(
                      ex.equipmentName,
                      style: const TextStyle(
                        color: AppColors.textTertiary,
                        fontSize: 12,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),

          const Icon(
            Icons.chevron_right_rounded,
            color: AppColors.textTertiary,
            size: 22,
          ),
        ],
      ),
    );
  }
}
