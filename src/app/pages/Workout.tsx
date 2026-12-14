import { useEffect, useMemo, useState } from 'react';
import { Check, Clock3, Dumbbell, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react';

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
  return Object.values(candidate.completed).every(
    (exercises) => Array.isArray(exercises) && exercises.every((exercise) => typeof exercise === 'string')
  );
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

export default function Workout() {
  const weekStart = useMemo(() => getWeekStart(new Date()), []);
  const [selectedDay, setSelectedDay] = useState(getCurrentDayIndex);
  const [progress, setProgress] = useState(() => loadProgress(weekStart));
  const workout = WORKOUTS[selectedDay];
  const completedExercises = progress.completed[String(selectedDay)] || [];
  const isRecoveryDay = workout.exercises.length === 0;
  const completedWorkouts = WORKOUTS.slice(0, 5).filter(
    (day, index) => day.exercises.every((exercise) => progress.completed[String(index)]?.includes(exercise.name))
  ).length;
  const finishedToday = !isRecoveryDay && completedExercises.length === workout.exercises.length;
  const todayDate = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  useEffect(() => {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  }, [progress]);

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
  };

  return (
    <div className="workout-page">
      <header className="workout-page-heading">
        <div>
          <p className="dayflow-kicker">Strength training · weekly plan</p>
          <h1 className="dayflow-h1">Your workout</h1>
          <p className="dayflow-body">{todayDate} <span className="workout-heading-dot">·</span> A focused 30-minute session, at your pace.</p>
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
            return (
              <button
                type="button"
                aria-pressed={selectedDay === index}
                key={day.name}
                className={`workout-day-tab ${selectedDay === index ? 'is-selected' : ''} ${dayDone ? 'is-complete' : ''}`}
                onClick={() => setSelectedDay(index)}
              >
                <span className="workout-day-label">{WEEKDAYS[index]}</span>
                <span className="workout-day-marker">
                  {dayDone ? <Check size={15} strokeWidth={2.5} /> : isToday ? <span className="workout-today-dot" /> : <span className="workout-day-empty" />}
                </span>
              </button>
            );
          })}
        </div>
        <p className="workout-week-hint"><span className="workout-today-dot" /> Today <span className="workout-hint-divider">·</span> Select a day to view its plan</p>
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
                <div className="workout-duration"><Clock3 size={15} /> 30 min</div>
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
                {workout.note && <div className="workout-session-note"><ShieldCheck size={17} />{workout.note}</div>}
                <div className="workout-exercise-list">
                  {workout.exercises.map((exercise, index) => {
                    const isDone = completedExercises.includes(exercise.name);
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
                          <div className="workout-exercise-heading">
                            <span className="workout-exercise-number">{String(index + 1).padStart(2, '0')}</span>
                            <h3 className={isDone ? 'is-done' : ''}>{exercise.name}</h3>
                          </div>
                          <div className="workout-exercise-meta">
                            <span>{exercise.sets} sets</span><i />
                            <span>{exercise.reps} reps</span>
                            {exercise.load && <><i /><span>{exercise.load}</span></>}
                          </div>
                          {exercise.tip && <p className="workout-exercise-tip">{exercise.tip}</p>}
                        </div>
                      </article>
                    );
                  })}
                </div>
                <p className="workout-session-footnote">Rest 45–60 seconds between sets. If time is tight, reduce sets—never rush your technique or rest.</p>
              </>
            )}
          </section>

          <section className="workout-routine-card dayflow-surface-card">
            <div className="workout-section-heading">
              <div><p className="dayflow-kicker">Make the most of 30 minutes</p><h2 className="workout-section-title">Your session flow</h2></div>
              <Clock3 size={19} />
            </div>
            <div className="workout-routine-steps">
              <div className="workout-routine-step"><span className="workout-routine-time">0–3 <small>MIN</small></span><div><h3>Warm up</h3><p>Shoulder circles, arm swings, hip mobility, and bodyweight squats.</p></div></div>
              <div className="workout-routine-step"><span className="workout-routine-time">3–25 <small>MIN</small></span><div><h3>Strength work</h3><p>Follow today’s exercises. Rest 45–60 seconds between sets.</p></div></div>
              <div className="workout-routine-step"><span className="workout-routine-time">25–30 <small>MIN</small></span><div><h3>Cool down</h3><p>Gentle stretches for the muscles you trained today.</p></div></div>
            </div>
          </section>
        </main>

        <aside className="workout-side-column">
          <section className="workout-guide-card dayflow-surface-card">
            <div className="workout-section-heading">
              <div><p className="dayflow-kicker">Train smart</p><h2 className="workout-section-title">Progress over time</h2></div>
              <Sparkles size={18} />
            </div>
            <ul className="workout-guide-list">
              <li><span>01</span><div><strong>Add repetitions</strong><p>Work toward the top of the listed rep range.</p></div></li>
              <li><span>02</span><div><strong>Add weight</strong><p>Add a compatible plate when you can do so safely.</p></div></li>
              <li><span>03</span><div><strong>Slow the lowering</strong><p>Take about 3 seconds to lower the weight.</p></div></li>
              <li><span>04</span><div><strong>Keep progressing gradually</strong><p>Don’t increase reps and weight at the same time.</p></div></li>
            </ul>
          </section>

          <section className="workout-recovery-card dayflow-surface-card">
            <p className="dayflow-kicker">Recovery & fueling</p>
            <h2 className="workout-section-title">The work between workouts</h2>
            <div className="workout-recovery-stat"><span>Protein</span><strong>110–120 g <small>/ day</small></strong></div>
            <div className="workout-recovery-stat"><span>Sleep</span><strong>7–9 <small>hours</small></strong></div>
            <div className="workout-recovery-stat"><span>Weight gain aim</span><strong>250–400 g <small>/ week</small></strong></div>
            <p className="workout-calorie-note">A starting intake of about 2,600–2,700 kcal/day was suggested; adjust based on your weight trend.</p>
            <div className="workout-medical-note"><ShieldCheck size={17} /><p>With a BMI around 16.7, consider a medical assessment before pursuing weight gain aggressively.</p></div>
          </section>

          <section className="workout-equipment-note">
            <Dumbbell size={17} />
            <p><strong>Equipment note</strong><br />12 kg of total plates may become limiting for lower-body lifts. Prioritize good form and controlled single-leg variations; heavier resistance may eventually be needed.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
