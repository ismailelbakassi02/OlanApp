import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import SafeArea from '../../components/SafeArea';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { coachChat } from '../../api/blackbox';
import { useCoachStore, useAuthStore } from '../../store/useStore';
import { ChatMessage } from '../../types';

export default function CoachScreen() {
  const { t } = useTranslation();
  const { messages, addMessage, isTyping, setIsTyping } = useCoachStore();
  const { profile } = useAuthStore();
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    if (messages.length === 0) {
      const welcomeMsg: ChatMessage = {
        id: `msg-welcome`,
        role: 'assistant',
        content: t('coach.welcomeMessage'),
        timestamp: new Date().toISOString(),
      };
      addMessage(welcomeMsg);
    }
  }, []);

  const sendMessage = async () => {
    if (!inputText.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: inputText.trim(),
      timestamp: new Date().toISOString(),
    };
    addMessage(userMsg);
    setInputText('');
    setIsTyping(true);

    try {
      const chatHistory = [...messages, userMsg].map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      }));
      const response = await coachChat(chatHistory, profile || {});

      const aiMsg: ChatMessage = {
        id: `msg-${Date.now()}-ai`,
        role: 'assistant',
        content: response,
        timestamp: new Date().toISOString(),
      };
      addMessage(aiMsg);
    } catch (err) {
      console.error('Coach chat error:', err);
      const errorMsg: ChatMessage = {
        id: `msg-${Date.now()}-err`,
        role: 'assistant',
        content: t('coach.errorMessage'),
        timestamp: new Date().toISOString(),
      };
      addMessage(errorMsg);
    } finally {
      setIsTyping(false);
    }
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[msgStyles.bubble, isUser ? msgStyles.userBubble : msgStyles.aiBubble]}>
        {!isUser && (
          <View style={msgStyles.aiAvatar}>
            <Ionicons name="fitness" size={16} color={COLORS.accent} />
          </View>
        )}
        <View style={[msgStyles.content, isUser ? msgStyles.userContent : msgStyles.aiContent]}>
          <Text style={[msgStyles.text, isUser ? msgStyles.userText : msgStyles.aiText]}>
            {item.content}
          </Text>
          <Text style={msgStyles.time}>
            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  };

  const quickActions = [
    { label: t('coach.quickForm'), icon: 'body-outline', prompt: t('coach.formPrompt') },
    { label: t('coach.quickNutrition'), icon: 'nutrition-outline', prompt: t('coach.nutritionPrompt') },
    { label: t('coach.quickRecovery'), icon: 'bed-outline', prompt: t('coach.recoveryPrompt') },
    { label: t('coach.quickMotivation'), icon: 'flame-outline', prompt: t('coach.motivationPrompt') },
  ];

  return (
    <SafeArea>
      <KeyboardAvoidingView
        style={mainStyles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        {/* Header */}
        <View style={mainStyles.header}>
          <View style={mainStyles.coachAvatar}>
            <Ionicons name="fitness" size={24} color={COLORS.accent} />
          </View>
          <View>
            <Text style={mainStyles.headerTitle}>{t('coach.title')}</Text>
            <Text style={mainStyles.headerSubtitle}>{t('coach.subtitle')}</Text>
          </View>
        </View>

        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={mainStyles.messageList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          ListHeaderComponent={
            messages.length <= 1 ? (
              <View style={mainStyles.quickActionsContainer}>
                <Text style={mainStyles.quickTitle}>{t('coach.quickActions')}</Text>
                <View style={mainStyles.quickGrid}>
                  {quickActions.map((action, idx) => (
                    <TouchableOpacity
                      key={idx}
                      style={mainStyles.quickBtn}
                      onPress={() => {
                        setInputText(action.prompt);
                      }}
                    >
                      <Ionicons name={action.icon as any} size={20} color={COLORS.accent} />
                      <Text style={mainStyles.quickBtnText}>{action.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : null
          }
          ListFooterComponent={
            isTyping ? (
              <View style={msgStyles.typingContainer}>
                <View style={msgStyles.aiAvatar}>
                  <Ionicons name="fitness" size={16} color={COLORS.accent} />
                </View>
                <View style={msgStyles.typingBubble}>
                  <ActivityIndicator size="small" color={COLORS.accent} />
                  <Text style={msgStyles.typingText}>{t('coach.typing')}</Text>
                </View>
              </View>
            ) : null
          }
        />

        {/* Input */}
        <View style={mainStyles.inputContainer}>
          <TextInput
            style={mainStyles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder={t('coach.placeholder')}
            placeholderTextColor={COLORS.textTertiary}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[mainStyles.sendBtn, !inputText.trim() && mainStyles.sendBtnDisabled]}
            onPress={sendMessage}
            disabled={!inputText.trim() || isTyping}
          >
            <Ionicons
              name="send"
              size={20}
              color={inputText.trim() ? COLORS.text : COLORS.textTertiary}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeArea>
  );
}

const mainStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  coachAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.accent + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '800',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textTertiary,
  },
  messageList: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
  },
  quickActionsContainer: {
    marginBottom: SPACING.lg,
  },
  quickTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  quickBtn: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickBtnText: {
    flex: 1,
    fontSize: FONTS.sizes.sm,
    color: COLORS.text,
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: SPACING.sm,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.xl,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: COLORS.backgroundCard,
  },
});

const msgStyles = StyleSheet.create({
  bubble: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  userBubble: {
    justifyContent: 'flex-end',
  },
  aiBubble: {
    justifyContent: 'flex-start',
  },
  aiAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.accent + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  content: {
    maxWidth: '75%',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
  },
  userContent: {
    backgroundColor: COLORS.accent,
    borderBottomRightRadius: 4,
  },
  aiContent: {
    backgroundColor: COLORS.backgroundCard,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  text: {
    fontSize: FONTS.sizes.md,
    lineHeight: 22,
  },
  userText: {
    color: COLORS.text,
  },
  aiText: {
    color: COLORS.text,
  },
  time: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textTertiary,
    marginTop: SPACING.xs,
    textAlign: 'right',
  },
  typingContainer: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.backgroundCard,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  typingText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textTertiary,
  },
});
