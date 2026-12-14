import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  Clock3,
  Dumbbell,
  Droplets,
  Moon,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Utensils,
} from 'lucide-react';

type Exercise = {
  name: string;
  sets: number;
  reps: string;
  load?: string;
  tip?: string;
};

type WorkoutDay = {
  name: string;
  focus: string;
  exercises: Exercise[];
  note?: string;
};

type WorkoutProgress = {
  weekStart: string;
  completed: Record<string, string[]>;
  sessionSecondsByDay?: Record<string, number>;
};

type ActiveWorkout = {
  dayIndex: number;
  startedAt: number;
  elapsedBeforePause: number;
  isPaused: boolean;
};

const WORKOUTS: WorkoutDay[] = [
  {
    name: 'Monday',
    focus: 'Chest + Triceps',
    exercises: [
      { name: 'Dumbbell floor press', sets: 3, reps: '10–15', load: '4–6 kg / dumbbell', tip: 'Keep elbows about 30–45° from your torso.' },
      { name: 'Dumbbell floor fly', sets: 2, reps: '12–15', tip: 'Lower with control; don’t let your upper arms hit the floor forcefully.' },
      { name: 'Dumbbell pullover', sets: 2, reps: '12' },
      { name: 'Overhead dumbbell triceps extension', sets: 2, reps: '10–12', tip: 'Keep your elbows steady.' },
      { name: 'Close-grip push-ups', sets: 2, reps: '8–12' },
    ],
  },
  {
    name: 'Tuesday',
    focus: 'Back + Biceps',
    exercises: [
      { name: 'Bent-over dumbbell rows', sets: 3, reps: '10–15', load: '4–6 kg / dumbbell', tip: 'Keep a neutral spine and pull toward your waist.' },
      { name: 'Single-arm dumbbell rows', sets: 2, reps: '12 each side' },
      { name: 'Bent-over reverse fly', sets: 2, reps: '12–15' },
      { name: 'Alternating dumbbell curls', sets: 2, reps: '10–12', load: '2–4 kg / dumbbell', tip: 'Avoid swinging your body.' },
      { name: 'Hammer curls', sets: 2, reps: '10–12', load: '2–4 kg / dumbbell' },
    ],
  },
  {
    name: 'Wednesday',
    focus: 'Legs + Glutes',
    exercises: [
      { name: 'Goblet squats', sets: 3, reps: '12–15', load: '4–6 kg total', tip: 'Keep your heels grounded.' },
      { name: 'Dumbbell reverse lunges', sets: 2, reps: '10 each leg' },
      { name: 'Dumbbell Romanian deadlift', sets: 3, reps: '12', load: '4–6 kg / dumbbell', tip: 'Hinge at the hips and push them back.' },
      { name: 'Dumbbell glute bridges', sets: 2, reps: '15', tip: 'Squeeze your glutes at the top.' },
      { name: 'Standing calf raises', sets: 2, reps: '15–20' },
    ],
  },
  {
    name: 'Thursday',
    focus: 'Shoulders + Arms',
    exercises: [
      { name: 'Standing dumbbell shoulder press', sets: 3, reps: '10–12', load: '2–4 kg / dumbbell', tip: 'Avoid arching your lower back.' },
      { name: 'Dumbbell lateral raises', sets: 3, reps: '12–15', load: '1–2 kg / dumbbell', tip: 'Choose a lighter weight and control the lift.' },
      { name: 'Rear delt fly', sets: 2, reps: '12–15' },
      { name: 'Dumbbell concentration curls', sets: 2, reps: '12 each side' },
      { name: 'Overhead triceps extension', sets: 2, reps: '10–12' },
    ],
  },
  {
    name: 'Friday',
    focus: 'Full Body',
    note: 'Keep this session moderate, not exhausting. Finish each set with 2–3 good reps still in reserve.',
    exercises: [
      { name: 'Dumbbell squats', sets: 2, reps: '12' },
      { name: 'Dumbbell floor press', sets: 2, reps: '12' },
      { name: 'Bent-over dumbbell rows', sets: 2, reps: '12' },
      { name: 'Dumbbell Romanian deadlift', sets: 2, reps: '12' },
      { name: 'Dumbbell hammer curls', sets: 2, reps: '12' },
    ],
  },
  { name: 'Saturday', focus: 'Recovery', exercises: [] },
  { name: 'Sunday', focus: 'Recovery', exercises: [] },
];

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const PROGRESS_KEY = 'dayflow:workout-progress';

function isWorkoutProgress(value: unknown): value is WorkoutProgress {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as { weekStart?: unknown; completed?: unknown };
  if (
    typeof candidate.weekStart !== 'string' ||
    typeof candidate.completed !== 'object' ||
    candidate.completed === null ||
    Array.isArray(candidate.completed)
  ) {
    return false;
  }
  const validCompleted = Object.values(candidate.completed).every(
    (exercises) => Array.isArray(exercises) && exercises.every((exercise) => typeof exercise === 'string')
  );
  const sessionSecondsByDay = (value as { sessionSecondsByDay?: unknown }).sessionSecondsByDay;
  const validSessionSeconds = sessionSecondsByDay === undefined || (
    typeof sessionSecondsByDay === 'object' &&
    sessionSecondsByDay !== null &&
    !Array.isArray(sessionSecondsByDay) &&
    Object.values(sessionSecondsByDay).every((seconds) => typeof seconds === 'number' && Number.isFinite(seconds) && seconds >= 0)
  );
  return validCompleted && validSessionSeconds;
}

function getWeekStart(date: Date) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`;
}

function loadProgress(weekStart: string): WorkoutProgress {
  try {
    const stored = localStorage.getItem(PROGRESS_KEY);
    if (!stored) return { weekStart, completed: {} };
    const parsed: unknown = JSON.parse(stored);
    if (isWorkoutProgress(parsed) && parsed.weekStart === weekStart) return parsed;
  } catch {
    return { weekStart, completed: {} };
  }
  return { weekStart, completed: {} };
}

function getCurrentDayIndex() {
  return (new Date().getDay() + 6) % 7;
}

function getWeekDates(weekStart: string) {
  const [year, month, day] = weekStart.split('-').map(Number);
  return Array.from({ length: 7 }, (_, index) => new Date(year, month - 1, day + index));
}

export default function Workout() {
  const weekStart = useMemo(() => getWeekStart(new Date()), []);
  const weekDates = useMemo(() => getWeekDates(weekStart), [weekStart]);
  const [selectedDay, setSelectedDay] = useState(getCurrentDayIndex);
  const [progress, setProgress] = useState(() => loadProgress(weekStart));
  const [activeWorkout, setActiveWorkout] = useState<ActiveWorkout | null>(null);
  const [clockNow, setClockNow] = useState(Date.now());
  const [expandedExercise, setExpandedExercise] = useState<string | null>(null);
  const workout = WORKOUTS[selectedDay];
  const completedExercises = workout.exercises
    .filter((exercise) => progress.completed[String(selectedDay)]?.includes(exercise.name))
    .map((exercise) => exercise.name);
  const isRecoveryDay = workout.exercises.length === 0;
  const completedWorkouts = WORKOUTS.slice(0, 5).filter(
    (day, index) => day.exercises.every((exercise) => progress.completed[String(index)]?.includes(exercise.name))
  ).length;
  const finishedToday = !isRecoveryDay && completedExercises.length === workout.exercises.length;
  const elapsedSeconds = activeWorkout
    ? activeWorkout.elapsedBeforePause + (activeWorkout.isPaused ? 0 : Math.floor((clockNow - activeWorkout.startedAt) / 1000))
    : 0;
  const totalWorkoutSeconds = Object.values(progress.sessionSecondsByDay || {}).reduce((total, seconds) => total + seconds, 0) + elapsedSeconds;
  const totalWorkoutMinutes = Math.floor(totalWorkoutSeconds / 60);
  const workoutTimeLabel = totalWorkoutSeconds === 0
    ? '0 min'
    : totalWorkoutSeconds < 60
      ? `${totalWorkoutSeconds} sec`
      : totalWorkoutMinutes >= 60
        ? `${Math.floor(totalWorkoutMinutes / 60)}h ${totalWorkoutMinutes % 60}m`
        : `${totalWorkoutMinutes} min`;
  const chartValues = WORKOUTS.map((day, index) => (
    day.exercises.length
      ? (progress.completed[String(index)] || []).filter((name) => day.exercises.some((exercise) => exercise.name === name)).length / day.exercises.length
      : 0
  ));
  const chartPoints = chartValues.map((value, index) => `${15 + index * 35},${70 - Math.round(value * 52)}`).join(' ');
  const chartArea = `M 15 70 L ${chartPoints.replaceAll(' ', ' L ')} L 225 70 Z`;

  useEffect(() => {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    if (!activeWorkout || activeWorkout.isPaused) return;
    const intervalId = window.setInterval(() => setClockNow(Date.now()), 1000);
    return () => window.clearInterval(intervalId);
  }, [activeWorkout]);

  const toggleExercise = (exerciseName: string) => {
    setProgress((current) => {
      const currentDay = current.completed[String(selectedDay)] || [];
      const nextDay = currentDay.includes(exerciseName)
        ? currentDay.filter((name) => name !== exerciseName)
        : [...currentDay, exerciseName];
      return {
        ...current,
        completed: { ...current.completed, [String(selectedDay)]: nextDay },
      };
    });
  };

  const resetProgress = () => {
    setProgress({ weekStart, completed: {} });
    setActiveWorkout(null);
  };

  const togglePause = () => {
    setActiveWorkout((current) => {
      if (!current) return current;
      if (!current.isPaused) {
        return {
          ...current,
          elapsedBeforePause: current.elapsedBeforePause + Math.floor((Date.now() - current.startedAt) / 1000),
          isPaused: true,
        };
      }
      return { ...current, startedAt: Date.now(), isPaused: false };
    });
    setClockNow(Date.now());
  };

  const finishWorkout = () => {
    if (!activeWorkout) return;
    const sessionSeconds = activeWorkout.elapsedBeforePause + (
      activeWorkout.isPaused ? 0 : Math.floor((Date.now() - activeWorkout.startedAt) / 1000)
    );
    if (sessionSeconds > 0) {
      const dayKey = String(activeWorkout.dayIndex);
      setProgress((current) => ({
        ...current,
        sessionSecondsByDay: {
          ...current.sessionSecondsByDay,
          [dayKey]: (current.sessionSecondsByDay?.[dayKey] || 0) + sessionSeconds,
        },
      }));
    }
    setActiveWorkout(null);
  };

  const startWorkout = () => {
    setClockNow(Date.now());
    setActiveWorkout({
      dayIndex: selectedDay,
      startedAt: Date.now(),
      elapsedBeforePause: 0,
      isPaused: false,
    });
  };

  const formatElapsedTime = (seconds: number) => (
    `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
  );

  return (
    <div className="workout-page">
      <header className="workout-page-heading">
        <div>
          <p className="dayflow-kicker">Your weekly plan</p>
          <h1 className="dayflow-h1">Your workout</h1>
          <p className="dayflow-body">Build strength. Stay consistent.</p>
        </div>
        <div className="workout-equipment-pill"><Dumbbell size={16} /> Adjustable dumbbells</div>
      </header>

      <div className="workout-week-card dayflow-surface-card">
        <div className="workout-week-topline">
          <div>
            <p className="dayflow-kicker">This week</p>
            <h2 className="workout-week-title">{completedWorkouts}<span> / 5 sessions complete</span></h2>
          </div>
          <button type="button" className="workout-reset-button" onClick={resetProgress} aria-label="Reset weekly workout tracker">
            <RotateCcw size={15} /> <span>Reset week</span>
          </button>
        </div>
        <div className="workout-week-days" role="group" aria-label="Choose a day in your workout plan">
          {WORKOUTS.map((day, index) => {
            const dayDone = index < 5 && day.exercises.every((exercise) => progress.completed[String(index)]?.includes(exercise.name));
            const isToday = index === getCurrentDayIndex();
            const date = weekDates[index];
            return (
              <button
                type="button"
                aria-pressed={selectedDay === index}
                aria-label={`${day.name}, ${date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}${dayDone ? ', workout complete' : ''}`}
                disabled={Boolean(activeWorkout)}
                key={day.name}
                className={`workout-day-tab ${selectedDay === index ? 'is-selected' : ''} ${dayDone ? 'is-complete' : ''}`}
                onClick={() => setSelectedDay(index)}
              >
                <span className="workout-day-label">{WEEKDAYS[index]}</span>
                <span className="workout-day-number">{date.getDate()}</span>
                <span className="workout-day-marker">
                  {dayDone ? <Check size={13} strokeWidth={2.5} /> : isToday ? <span className="workout-today-dot" /> : <span className="workout-day-empty" />}
                </span>
              </button>
            );
          })}
        </div>
        <p className="workout-week-hint"><span className="workout-today-dot" /> Today <span className="workout-hint-divider">·</span> Choose a day to view its plan</p>
      </div>

      <div className="workout-content-grid">
        <main className="workout-main-column">
          <section className="workout-session-card dayflow-surface-card">
            <div className="workout-session-header">
              <div>
                <p className="dayflow-kicker">{workout.name === WORKOUTS[getCurrentDayIndex()].name ? 'Today’s session' : `${workout.name} plan`}</p>
                <h2 className="workout-session-title">{workout.focus}</h2>
              </div>
              {!isRecoveryDay && (
                <div className="workout-duration"><Clock3 size={15} /> About 30 min</div>
              )}
            </div>

            {isRecoveryDay ? (
              <div className="workout-recovery">
                <div className="workout-recovery-icon"><Sparkles size={22} /></div>
                <div>
                  <h3>Recovery is part of the plan.</h3>
                  <p>Take today off from strength training. Gentle walking, easy mobility, hydration, and a good night’s sleep all count.</p>
                </div>
              </div>
            ) : (
              <>
                <div className="workout-session-progress">
                  <div className="workout-progress-label">
                    <span>{finishedToday ? 'Session complete' : `${completedExercises.length} of ${workout.exercises.length} exercises complete`}</span>
                    <span>{Math.round((completedExercises.length / workout.exercises.length) * 100)}%</span>
                  </div>
                  <div className="workout-progress-track" role="progressbar" aria-valuenow={completedExercises.length} aria-valuemin={0} aria-valuemax={workout.exercises.length}>
                    <span style={{ width: `${(completedExercises.length / workout.exercises.length) * 100}%` }} />
                  </div>
                </div>
                <details className="workout-session-details">
                  <summary><Dumbbell size={15} /><span>Equipment & session details</span><ChevronDown size={15} /></summary>
                  <div className="workout-session-details-content">
                    <p><strong>Adjustable dumbbells</strong></p>
                    <p>12 kg of total plates may become limiting for lower-body lifts. Prioritize good form and controlled single-leg variations; heavier resistance may eventually be needed.</p>
                    <p>Rest 45–60 seconds between sets. If time is tight, reduce sets—never rush your technique or rest.</p>
                  </div>
                </details>
                {workout.note && <div className="workout-session-note"><ShieldCheck size={17} />{workout.note}</div>}
                <div className="workout-exercise-list">
                  {workout.exercises.map((exercise, index) => {
                    const isDone = completedExercises.includes(exercise.name);
                    const exerciseId = `${selectedDay}:${exercise.name}`;
                    const isExpanded = expandedExercise === exerciseId;
                    return (
                      <article key={exercise.name} className={`workout-exercise ${isDone ? 'is-done' : ''}`}>
                        <button
                          type="button"
                          className="workout-check"
                          aria-label={`${isDone ? 'Mark incomplete' : 'Mark complete'}: ${exercise.name}`}
                          aria-pressed={isDone}
                          onClick={() => toggleExercise(exercise.name)}
                        >
                          {isDone && <Check size={16} strokeWidth={2.5} />}
                        </button>
                        <div className="workout-exercise-info">
                          <button
                            type="button"
                            className="workout-exercise-toggle"
                            aria-expanded={isExpanded}
                            aria-controls={`workout-exercise-${selectedDay}-${index}`}
                            onClick={() => setExpandedExercise(isExpanded ? null : exerciseId)}
                          >
                            <span className="workout-exercise-copy">
                              <span className="workout-exercise-heading">
                                <span className="workout-exercise-number">{String(index + 1).padStart(2, '0')}</span>
                                <span className={`workout-exercise-name ${isDone ? 'is-done' : ''}`}>{exercise.name}</span>
                              </span>
                              <span className="workout-exercise-meta">
                                <span>{exercise.sets} sets</span><i />
                                <span>{exercise.reps} reps</span>
                                {exercise.load && <><i /><span>{exercise.load}</span></>}
                              </span>
                            </span>
                            <ChevronDown size={16} className="workout-exercise-chevron" />
                          </button>
                          <div id={`workout-exercise-${selectedDay}-${index}`} className={`workout-exercise-details ${isExpanded ? 'is-expanded' : ''}`}>
                            <div>
                              <p>{exercise.tip || 'Keep each repetition controlled and rest 45–60 seconds between sets.'}</p>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
                {finishedToday && <div className="workout-session-complete"><Sparkles size={16} /> Nicely done. You showed up for yourself.</div>}
                <div className="workout-session-actions">
                  {activeWorkout ? (
                    <div className="workout-active-controls">
                      <div className="workout-active-timer" aria-live="off"><Clock3 size={17} /><span>{formatElapsedTime(elapsedSeconds)}</span>{activeWorkout.isPaused && <small>Paused</small>}</div>
                      <button type="button" className="workout-secondary-button" onClick={togglePause}>
                        {activeWorkout.isPaused ? <Play size={15} /> : <Pause size={15} />}
                        {activeWorkout.isPaused ? 'Resume' : 'Pause'}
                      </button>
                      <button type="button" className="workout-start-button" onClick={finishWorkout}>Finish workout</button>
                    </div>
                  ) : (
                    <button type="button" className="workout-start-button" onClick={startWorkout}>
                      <Play size={16} fill="currentColor" /> Start workout
                    </button>
                  )}
                </div>
              </>
            )}
          </section>
        </main>

        <aside className="workout-side-column">
          <section className="workout-progress-card dayflow-surface-card">
            <div className="workout-section-heading">
              <div><p className="dayflow-kicker">A little, often</p><h2 className="workout-section-title">Progress over time</h2></div>
              <Clock3 size={18} />
            </div>
            <p className="workout-chart-caption">Exercises checked off this week</p>
            <div className="workout-chart-wrap">
              <svg className="workout-progress-chart" viewBox="0 0 240 84" role="img" aria-label="Exercise completion for each day this week">
                <line x1="15" y1="18" x2="225" y2="18" />
                <line x1="15" y1="44" x2="225" y2="44" />
                <line x1="15" y1="70" x2="225" y2="70" />
                <path className="workout-chart-area" d={chartArea} />
                <polyline className="workout-chart-line" points={chartPoints} />
                {chartValues.map((value, index) => (
                  <circle key={WEEKDAYS[index]} cx={15 + index * 35} cy={70 - Math.round(value * 52)} r="3" />
                ))}
              </svg>
              <div className="workout-chart-days" aria-hidden="true">
                {WEEKDAYS.map((day) => <span key={day}>{day}</span>)}
              </div>
            </div>
            <div className="workout-stat-grid">
              <div><strong>{completedWorkouts}<span> / 5</span></strong><small>Workouts done</small></div>
              <div><strong>{workoutTimeLabel}</strong><small>Total workout time</small></div>
            </div>
          </section>

          <section className="workout-recovery-card dayflow-surface-card">
            <p className="dayflow-kicker">Recovery & fueling</p>
            <h2 className="workout-section-title">Care for the in-between</h2>
            <div className="workout-recovery-prompts">
              <div><Droplets size={17} /><span><strong>Hydration</strong><small>Keep water nearby</small></span></div>
              <div><Utensils size={17} /><span><strong>Fuel</strong><small>Enjoy a balanced meal</small></span></div>
              <div><Moon size={17} /><span><strong>Rest</strong><small>Make space to recover</small></span></div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
