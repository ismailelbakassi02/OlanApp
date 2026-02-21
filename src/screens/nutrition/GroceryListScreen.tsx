import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import SafeArea from '../../components/SafeArea';
import Button from '../../components/Button';
import Card from '../../components/Card';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { suggestGroceries } from '../../api/blackbox';
import { useNutritionStore, useAuthStore } from '../../store/useStore';
import { GroceryList, GroceryCategory, GroceryItem } from '../../types';

export default function GroceryListScreen() {
  const navigation = useNavigation<any>();
  const { t } = useTranslation();
  const { groceryList, setGroceryList } = useNutritionStore();
  const { profile } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const generateGroceryList = async () => {
    setLoading(true);
    try {
      const goals = profile?.goals?.join(', ') || 'general fitness';
      const response = await suggestGroceries(goals, 'moderate');

      // Parse AI response
      try {
        const jsonMatch = response.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          const categories: GroceryCategory[] = [];

          if (parsed.categories && Array.isArray(parsed.categories)) {
            parsed.categories.forEach((cat: any) => {
              categories.push({
                name: cat.name || 'Other',
                items: (cat.items || []).map((item: any, idx: number) => ({
                  id: `item-${Date.now()}-${idx}`,
                  name: item.name || item,
                  quantity: item.quantity || '1',
                  estimatedPrice: item.price || item.estimatedPrice || '',
                  isChecked: false,
                })),
              });
            });
          }

          const list: GroceryList = {
            id: `grocery-${Date.now()}`,
            userId: '',
            weekStartDate: new Date().toISOString().split('T')[0],
            categories,
            estimatedBudget: parsed.estimatedBudget || parsed.budget || '',
            createdAt: new Date().toISOString(),
          };

          setGroceryList(list);
        }
      } catch (parseErr) {
        console.error('Parse error:', parseErr);
      }
    } catch (err) {
      console.error('Grocery generation error:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleItem = (catIdx: number, itemIdx: number) => {
    if (!groceryList) return;
    const updated = { ...groceryList };
    const categories = [...updated.categories];
    const items = [...categories[catIdx].items];
    items[itemIdx] = { ...items[itemIdx], isChecked: !items[itemIdx].isChecked };
    categories[catIdx] = { ...categories[catIdx], items };
    updated.categories = categories;
    setGroceryList(updated);
  };

  const checkedCount = groceryList?.categories.reduce(
    (sum, cat) => sum + cat.items.filter(i => i.isChecked).length, 0
  ) || 0;
  const totalCount = groceryList?.categories.reduce(
    (sum, cat) => sum + cat.items.length, 0
  ) || 0;

  return (
    <SafeArea>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.title}>{t('nutrition.groceryList')}</Text>
        </View>

        {/* Generate Button */}
        {!groceryList && !loading && (
          <Card style={styles.generateCard}>
            <Ionicons name="cart-outline" size={48} color={COLORS.success} />
            <Text style={styles.generateTitle}>{t('nutrition.generateGrocery')}</Text>
            <Text style={styles.generateDesc}>{t('nutrition.generateGroceryDesc')}</Text>
            <Button
              title={t('nutrition.generate')}
              onPress={generateGroceryList}
              style={{ marginTop: SPACING.md }}
            />
          </Card>
        )}

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.accent} />
            <Text style={styles.loadingText}>{t('nutrition.generatingGrocery')}</Text>
          </View>
        )}

        {/* Grocery List */}
        {groceryList && (
          <>
            {/* Progress */}
            <Card style={styles.progressCard}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressText}>
                  {checkedCount}/{totalCount} {t('nutrition.itemsChecked')}
                </Text>
                {groceryList.estimatedBudget && (
                  <Text style={styles.budgetText}>{groceryList.estimatedBudget}</Text>
                )}
              </View>
              <View style={styles.progressBarBg}>
                <View
                  style={[
                    styles.progressBarFill,
                    { width: `${totalCount > 0 ? (checkedCount / totalCount) * 100 : 0}%` },
                  ]}
                />
              </View>
            </Card>

            {/* Categories */}
            {groceryList.categories.map((category, catIdx) => (
              <Card key={catIdx} style={styles.categoryCard}>
                <Text style={styles.categoryName}>{category.name}</Text>
                {category.items.map((item, itemIdx) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.itemRow}
                    onPress={() => toggleItem(catIdx, itemIdx)}
                  >
                    <Ionicons
                      name={item.isChecked ? 'checkbox' : 'square-outline'}
                      size={22}
                      color={item.isChecked ? COLORS.success : COLORS.textTertiary}
                    />
                    <View style={styles.itemInfo}>
                      <Text style={[styles.itemName, item.isChecked && styles.itemChecked]}>
                        {item.name}
                      </Text>
                      <Text style={styles.itemQuantity}>{item.quantity}</Text>
                    </View>
                    {item.estimatedPrice ? (
                      <Text style={styles.itemPrice}>{item.estimatedPrice}</Text>
                    ) : null}
                  </TouchableOpacity>
                ))}
              </Card>
            ))}

            {/* Regenerate */}
            <TouchableOpacity style={styles.regenerateBtn} onPress={generateGroceryList}>
              <Ionicons name="refresh-outline" size={18} color={COLORS.accent} />
              <Text style={styles.regenerateText}>{t('nutrition.regenerate')}</Text>
            </TouchableOpacity>
          </>
        )}

        <View style={{ height: SPACING.huge }} />
      </ScrollView>
    </SafeArea>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.backgroundCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '900',
    color: COLORS.text,
  },
  generateCard: {
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.xl,
  },
  generateTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '800',
    color: COLORS.text,
  },
  generateDesc: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: SPACING.lg,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: SPACING.xxxl,
    gap: SPACING.md,
  },
  loadingText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
  },
  progressCard: {
    marginBottom: SPACING.lg,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  progressText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  budgetText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.success,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: 3,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.success,
    borderRadius: 3,
  },
  categoryCard: {
    marginBottom: SPACING.md,
  },
  categoryName: {
    fontSize: FONTS.sizes.md,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.sm,
    textTransform: 'capitalize',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
    fontWeight: '600',
  },
  itemChecked: {
    textDecorationLine: 'line-through',
    color: COLORS.textTertiary,
  },
  itemQuantity: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textTertiary,
    marginTop: 2,
  },
  itemPrice: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  regenerateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.lg,
  },
  regenerateText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.accent,
    fontWeight: '600',
  },
});
