import 'package:flutter/material.dart';
import 'package:pulseup/core/theme/app_colors.dart';
import 'package:pulseup/core/theme/glass_colors.dart';
import 'package:pulseup/shared/widgets/glass_card.dart';

class MuscleHeatmapWidget extends StatefulWidget {
  const MuscleHeatmapWidget({super.key});

  @override
  State<MuscleHeatmapWidget> createState() => _MuscleHeatmapWidgetState();
}

class _MuscleHeatmapWidgetState extends State<MuscleHeatmapWidget> {
  bool _isMale = true;
  bool _isFront = true;
  String _period = 'week';
  String _selectedMuscleKey = 'deltoids';

  final Map<String, MuscleDetail> _muscleData = {
    'deltoids': MuscleDetail(
      name: 'Плечи (Дельтовидные мышцы)',
      sets: 12,
      volumeKg: 5200,
      status: '🔥 Максимальная нагрузка',
      statusColor: AppColors.orange,
      recovery: '24–48 ч',
      recommendation: 'Отлично проработаны на последней тренировке. Дайте мышцам восстановиться 48 часов.',
    ),
    'chest': MuscleDetail(
      name: 'Грудные мышцы (Большая и малая)',
      sets: 14,
      volumeKg: 8200,
      status: '🔥 Максимальная нагрузка',
      statusColor: AppColors.orange,
      recovery: '24–48 ч',
      recommendation: 'Высокий объем нагрузок. Запланируйте следующую жимовую сессию через 2 дня.',
    ),
    'lats': MuscleDetail(
      name: 'Широчайшие мышцы спины',
      sets: 0,
      volumeKg: 0,
      status: '⚠️ Недотренировано',
      statusColor: AppColors.textTertiary,
      recovery: '100% готовность',
      recommendation: 'Мышцы полностью отдохнули и готовы к тяжелым подтягиваниям и тягам.',
    ),
    'biceps': MuscleDetail(
      name: 'Бицепс (Двуглавая мышца плеча)',
      sets: 8,
      volumeKg: 3400,
      status: '⚡ Умеренная нагрузка',
      statusColor: AppColors.warning,
      recovery: 'Готова к тренировке',
      recommendation: 'Умеренный объем. Можно добавить 2-3 пампинг-подхода в следующей сессии.',
    ),
    'triceps': MuscleDetail(
      name: 'Трицепс (Трёхглавая мышца)',
      sets: 10,
      volumeKg: 4600,
      status: '🔥 Максимальная нагрузка',
      statusColor: AppColors.orange,
      recovery: '24 ч',
      recommendation: 'Хорошо прогружен в жимовых движениях и французском жиме.',
    ),
    'quads': MuscleDetail(
      name: 'Квадрицепсы (Бедра спереди)',
      sets: 10,
      volumeKg: 6800,
      status: '⚡ Умеренная нагрузка',
      statusColor: AppColors.warning,
      recovery: 'Готова к приседу',
      recommendation: 'Базовый объем выполнен. Готовы к полноценной сессии приседаний.',
    ),
    'glutes': MuscleDetail(
      name: 'Ягодичные мышцы',
      sets: 12,
      volumeKg: 8400,
      status: '🔥 Максимальная нагрузка',
      statusColor: AppColors.orange,
      recovery: '36 ч',
      recommendation: 'Отличный стимул в румынской тяге и выпадах.',
    ),
    'calves': MuscleDetail(
      name: 'Икроножные мышцы',
      sets: 0,
      volumeKg: 0,
      status: '⚠️ Недотренировано',
      statusColor: AppColors.textTertiary,
      recovery: '100% свежие',
      recommendation: 'Запланируйте 4-5 подходов подъемов на носки стоя.',
    ),
  };

  @override
  Widget build(BuildContext context) {
    final activeDetail = _muscleData[_selectedMuscleKey] ?? _muscleData['deltoids']!;
    final imagePath = _getImageAsset();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Controls Row — glass toggles
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Container(
              decoration: BoxDecoration(
                color: GlassColors.glassBackground,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: GlassColors.glassBorderSubtle),
              ),
              child: Row(
                children: [
                  _buildToggleBtn('Спереди', _isFront, () => setState(() => _isFront = true)),
                  _buildToggleBtn('Сзади', !_isFront, () => setState(() => _isFront = false)),
                ],
              ),
            ),
            Container(
              decoration: BoxDecoration(
                color: GlassColors.glassBackground,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: GlassColors.glassBorderSubtle),
              ),
              child: Row(
                children: [
                  _buildToggleBtn('👨 Муж', _isMale, () => setState(() => _isMale = true)),
                  _buildToggleBtn('👩 Жен', !_isMale, () => setState(() => _isMale = false)),
                ],
              ),
            ),
          ],
        ),
        const SizedBox(height: 12),

        // Period Pills
        Row(
          children: [
            _buildPeriodPill('Сегодня', 'today'),
            const SizedBox(width: 8),
            _buildPeriodPill('7 дней', 'week'),
            const SizedBox(width: 8),
            _buildPeriodPill('30 дней', 'month'),
          ],
        ),
        const SizedBox(height: 16),

        // Anatomical Image Card — glass
        GlassCard(
          padding: EdgeInsets.zero,
          backgroundColor: GlassColors.glassBackgroundElevated,
          child: SizedBox(
            height: 380,
            width: double.infinity,
            child: Stack(
              alignment: Alignment.center,
              children: [
                AspectRatio(
                  aspectRatio: 9 / 16,
                  child: Image.asset(
                    imagePath,
                    fit: BoxFit.cover,
                    errorBuilder: (context, error, stackTrace) {
                      return Container(
                        color: GlassColors.glassBackground,
                        child: const Center(
                          child: Icon(Icons.accessibility_new_rounded, size: 80, color: AppColors.primary),
                        ),
                      );
                    },
                  ),
                ),
                Positioned(
                  bottom: 12,
                  child: Wrap(
                    spacing: 6,
                    children: [
                      _buildMuscleChip('Плечи', 'deltoids'),
                      _buildMuscleChip('Грудь', 'chest'),
                      _buildMuscleChip('Спина', 'lats'),
                      _buildMuscleChip('Ноги', 'quads'),
                      _buildMuscleChip('Руки', 'biceps'),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),

        // Muscle Inspector Card — glass
        GlassCard(
          backgroundColor: GlassColors.glassBackgroundElevated,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Text(
                      activeDetail.name,
                      style: const TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w700,
                        color: AppColors.textPrimary,
                      ),
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: activeDetail.statusColor.withOpacity(0.15),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      activeDetail.status,
                      style: TextStyle(
                        color: activeDetail.statusColor,
                        fontSize: 11,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  _buildStatPill('Подходов', '${activeDetail.sets}'),
                  const SizedBox(width: 12),
                  _buildStatPill('Объем', '${activeDetail.volumeKg} кг'),
                  const SizedBox(width: 12),
                  _buildStatPill('Готовность', activeDetail.recovery),
                ],
              ),
              const SizedBox(height: 12),
              Text(
                activeDetail.recommendation,
                style: const TextStyle(
                  fontSize: 13,
                  height: 1.4,
                  color: AppColors.textSecondary,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  String _getImageAsset() {
    if (_isMale) {
      return _isFront ? 'assets/images/male_front.png' : 'assets/images/male_back.png';
    } else {
      return _isFront ? 'assets/images/female_front.png' : 'assets/images/female_back.png';
    }
  }

  Widget _buildToggleBtn(String label, bool isSelected, VoidCallback onTap) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
        decoration: BoxDecoration(
          color: isSelected ? AppColors.primary : Colors.transparent,
          borderRadius: BorderRadius.circular(10),
        ),
        child: Text(
          label,
          style: TextStyle(
            color: isSelected ? AppColors.textOnAccent : AppColors.textSecondary,
            fontSize: 12,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
    );
  }

  Widget _buildPeriodPill(String label, String value) {
    final isSelected = _period == value;
    return GestureDetector(
      onTap: () => setState(() => _period = value),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
        decoration: BoxDecoration(
          color: isSelected ? AppColors.primary.withOpacity(0.15) : GlassColors.glassBackground,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: isSelected ? AppColors.primary : GlassColors.glassBorderSubtle,
          ),
        ),
        child: Text(
          label,
          style: TextStyle(
            color: isSelected ? AppColors.primary : AppColors.textSecondary,
            fontSize: 12,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
    );
  }

  Widget _buildMuscleChip(String label, String key) {
    final isSelected = _selectedMuscleKey == key;
    return GestureDetector(
      onTap: () => setState(() => _selectedMuscleKey = key),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
        decoration: BoxDecoration(
          color: isSelected ? AppColors.orange : GlassColors.glassBackgroundElevated,
          borderRadius: BorderRadius.circular(10),
          border: Border.all(
            color: isSelected ? AppColors.orange : GlassColors.glassBorderSubtle,
          ),
        ),
        child: Text(
          label,
          style: TextStyle(
            color: isSelected ? AppColors.textOnAccent : AppColors.textPrimary,
            fontSize: 11,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
    );
  }

  Widget _buildStatPill(String title, String value) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(8),
        decoration: BoxDecoration(
          color: GlassColors.glassBackground,
          borderRadius: BorderRadius.circular(10),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(title, style: const TextStyle(fontSize: 10, color: AppColors.textTertiary)),
            const SizedBox(height: 2),
            Text(
              value,
              style: const TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w700,
                color: AppColors.textPrimary,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class MuscleDetail {
  final String name;
  final int sets;
  final int volumeKg;
  final String status;
  final Color statusColor;
  final String recovery;
  final String recommendation;

  MuscleDetail({
    required this.name,
    required this.sets,
    required this.volumeKg,
    required this.status,
    required this.statusColor,
    required this.recovery,
    required this.recommendation,
  });
}
