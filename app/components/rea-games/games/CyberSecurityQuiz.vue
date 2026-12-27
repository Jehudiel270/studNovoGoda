<script setup lang="ts">
import { computed, ref } from 'vue'
import { useReaGameCopy } from './rea-game-copy'
import { getReaCyberQuiz } from './rea-cyber-quiz-copy'

export type CyberGameId = 'phishing-detective' | 'password-lab' | 'cipher-breaker'

const props = defineProps<{ gameId: CyberGameId }>()
const emit = defineEmits<{ (event: 'score', value: number): void }>()
const { language, text } = useReaGameCopy()
const quiz = computed(() => getReaCyberQuiz(language.value, props.gameId))
const questionIndex = ref(0)
const score = ref(0)
const selectedIndex = ref<number | null>(null)
const currentQuestion = computed(() => quiz.value[questionIndex.value] ?? null)
const selectedOption = computed(() => selectedIndex.value === null ? null : currentQuestion.value?.options[selectedIndex.value] ?? null)

function chooseAnswer(index: number) {
  if (selectedIndex.value !== null || !currentQuestion.value) return

  selectedIndex.value = index
  if (currentQuestion.value.options[index]?.correct) {
    score.value += 1
    emit('score', score.value)
  }
}

function nextQuestion() {
  if (selectedIndex.value === null) return
  questionIndex.value += 1
  selectedIndex.value = null
}

function restart() {
  questionIndex.value = 0
  score.value = 0
  selectedIndex.value = null
  emit('score', 0)
}
</script>

<template>
  <section class="cyber-quiz" :aria-label="text('cyberArea')">
    <div v-if="currentQuestion" class="cyber-quiz__panel">
      <div class="cyber-quiz__meta">
        <span><UIcon name="i-lucide-shield-check" /> {{ text('cyberChallenge') }} {{ questionIndex + 1 }} / {{ quiz.length }}</span>
        <span>{{ score }} {{ text('cyberPoints') }}</span>
      </div>

      <div class="cyber-quiz__progress" role="progressbar" :aria-label="text('cyberProgress')" :aria-valuenow="questionIndex + 1" :aria-valuemax="quiz.length">
        <span :style="{ width: `${((questionIndex + 1) / quiz.length) * 100}%` }" />
      </div>

      <h2>{{ currentQuestion.prompt }}</h2>

      <div class="cyber-quiz__options">
        <button
          v-for="(option, index) in currentQuestion.options"
          :key="option.label"
          type="button"
          :disabled="selectedIndex !== null"
          :aria-label="selectedIndex === null
            ? option.label
            : `${option.label}, ${option.correct
              ? text('answerCorrect')
              : selectedIndex === index
                ? text('answerIncorrect')
                : ''}`"
          :aria-pressed="selectedIndex === index"
          :class="{
            'is-correct': selectedIndex !== null && option.correct,
            'is-wrong': selectedIndex === index && !option.correct
          }"
          @click="chooseAnswer(index)"
        >
          <span class="cyber-quiz__option-index">0{{ index + 1 }}</span>
          <span>{{ option.label }}</span>
          <UIcon v-if="selectedIndex !== null && option.correct" name="i-lucide-check" />
          <UIcon v-else-if="selectedIndex === index" name="i-lucide-x" />
        </button>
      </div>

      <Transition name="quiz-feedback">
        <div v-if="selectedOption" class="cyber-quiz__feedback" aria-live="polite">
          <p>{{ selectedOption.correct ? text('correct') : text('incorrect') }}</p>
          <span>{{ currentQuestion.explanation }}</span>
          <button type="button" @click="nextQuestion">
            {{ questionIndex + 1 === quiz.length ? text('seeResult') : text('nextChallenge') }}
            <UIcon name="i-lucide-arrow-right" />
          </button>
        </div>
      </Transition>
    </div>

    <div v-else class="cyber-quiz__result" aria-live="polite">
      <span class="cyber-quiz__result-icon"><UIcon name="i-lucide-shield-check" /></span>
      <p class="cyber-quiz__result-label">{{ text('missionComplete') }}</p>
      <h2>{{ score }} / {{ quiz.length }}</h2>
      <p>{{ score === quiz.length ? text('cyberPerfect') : text('cyberResult') }}</p>
      <button type="button" @click="restart"><UIcon name="i-lucide-rotate-ccw" /> {{ text('replay') }}</button>
    </div>
  </section>
</template>

<style scoped>
.cyber-quiz {
  color: var(--text-color);
}

.cyber-quiz__panel,
.cyber-quiz__result {
  max-width: 46rem;
  margin-inline: auto;
  padding: 1.25rem;
  border: 1px solid var(--border-color);
  border-radius: 1rem;
  background: var(--theme-panel);
}

.cyber-quiz__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  color: var(--muted-color);
  font-size: 0.75rem;
}

.cyber-quiz__meta span:first-child {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  color: var(--primary-color);
}

.cyber-quiz__meta :deep(svg) { width: 1rem; height: 1rem; }

.cyber-quiz__progress {
  height: 0.3rem;
  margin-top: 0.85rem;
  overflow: hidden;
  border-radius: 1rem;
  background: var(--theme-soft-primary);
}

.cyber-quiz__progress span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--primary-color), var(--accent-color));
  transition: width 350ms ease;
}

.cyber-quiz__panel h2 {
  margin-top: 1.35rem;
  color: var(--text-color);
  font-size: 1.2rem;
  font-weight: 700;
  line-height: 1.55;
}

.cyber-quiz__options {
  display: grid;
  gap: 0.6rem;
  margin-top: 1.1rem;
}

.cyber-quiz__options button {
  display: grid;
  grid-template-columns: 2rem 1fr auto;
  align-items: center;
  gap: 0.75rem;
  min-height: 3.5rem;
  padding: 0.65rem 0.8rem;
  border: 1px solid var(--border-color);
  border-radius: 0.75rem;
  background: var(--theme-panel-solid);
  color: var(--text-color);
  text-align: left;
  cursor: pointer;
  transition: border-color 180ms ease, transform 180ms ease, background-color 180ms ease;
}

.cyber-quiz__options button:hover:not(:disabled) {
  transform: translateX(3px);
  border-color: var(--primary-color);
}

.cyber-quiz__options button.is-correct {
  border-color: #43a88b;
  background: color-mix(in srgb, #43a88b 13%, var(--theme-panel-solid));
}

.cyber-quiz__options button.is-wrong {
  border-color: #d47889;
  background: color-mix(in srgb, #d47889 13%, var(--theme-panel-solid));
}

.cyber-quiz__option-index {
  color: var(--accent-color);
  font-family: var(--font-mono);
  font-size: 0.7rem;
}

.cyber-quiz__feedback {
  margin-top: 1rem;
  padding: 0.9rem;
  border-left: 3px solid var(--accent-color);
  border-radius: 0 0.6rem 0.6rem 0;
  background: var(--theme-soft-accent);
}

.cyber-quiz__feedback > p {
  color: var(--primary-color);
  font-size: 0.9rem;
  font-weight: 700;
}

.cyber-quiz__feedback > span {
  display: block;
  margin-top: 0.3rem;
  color: var(--muted-color);
  font-size: 0.82rem;
  line-height: 1.6;
}

.cyber-quiz__feedback button,
.cyber-quiz__result button {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  margin-top: 0.75rem;
  padding: 0.55rem 0.8rem;
  border: 0;
  border-radius: 999px;
  background: var(--primary-color);
  color: white;
  font-size: 0.8rem;
  font-weight: 650;
  cursor: pointer;
}

.cyber-quiz__feedback button :deep(svg),
.cyber-quiz__result button :deep(svg) { width: 1rem; height: 1rem; }

.cyber-quiz__result {
  display: grid;
  justify-items: center;
  padding-block: 2rem;
  text-align: center;
}

.cyber-quiz__result-icon {
  display: grid;
  width: 3.6rem;
  height: 3.6rem;
  place-items: center;
  border-radius: 50%;
  background: var(--theme-soft-primary);
  color: var(--primary-color);
}

.cyber-quiz__result-icon :deep(svg) { width: 1.8rem; height: 1.8rem; }
.cyber-quiz__result-label { margin-top: 0.8rem; color: var(--accent-color); font-size: 0.72rem; text-transform: uppercase; }
.cyber-quiz__result h2 { margin-top: 0.3rem; color: var(--primary-color); font-size: 2.4rem; }
.cyber-quiz__result > p:last-of-type { margin-top: 0.3rem; color: var(--muted-color); font-size: 0.85rem; }

.quiz-feedback-enter-active,
.quiz-feedback-leave-active { transition: opacity 180ms ease, transform 180ms ease; }
.quiz-feedback-enter-from { opacity: 0; transform: translateY(0.4rem); }
.quiz-feedback-leave-to { opacity: 0; transform: translateY(-0.25rem); }

@media (max-width: 520px) {
  .cyber-quiz__panel,
  .cyber-quiz__result { padding: 0.9rem; }
  .cyber-quiz__panel h2 { font-size: 1.05rem; }
  .cyber-quiz__options button { grid-template-columns: 1.5rem 1fr auto; gap: 0.5rem; font-size: 0.83rem; }
}

@media (prefers-reduced-motion: reduce) {
  .cyber-quiz__progress span,
  .cyber-quiz__options button,
  .quiz-feedback-enter-active,
  .quiz-feedback-leave-active { transition: none; }
}
</style>