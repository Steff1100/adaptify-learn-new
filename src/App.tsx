import { useState, useEffect } from 'react'
import { blink } from '@/lib/blink'
import { useAuth } from '@/hooks/useAuth'
import { Toaster } from '@/components/ui/sonner'
import { Footer } from '@/components/layout/Footer'
import { 
  BookOpen, 
  Flame, 
  Trophy, 
  Star, 
  Zap, 
  Award, 
  ChevronRight, 
  Play,
  CheckCircle,
  Lock,
  Target,
  Crown,
  GraduationCap,
  X,
  Menu,
  Home,
  User,
  LogOut,
  Sparkles
} from 'lucide-react'

// Types
interface Course {
  id: string
  title: string
  description: string
  category: string
  difficulty: string
  thumbnailUrl: string
  totalLessons: number
  totalXp: number
}

interface Lesson {
  id: string
  courseId: string
  title: string
  content: string
  lessonType: string
  xpReward: number
  orderIndex: number
}

interface UserStats {
  userId: string
  totalXp: number
  level: number
  currentStreak: number
  longestStreak: number
  lessonsCompleted: number
  coursesCompleted: number
  lastActivityDate?: string
}

interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  xpReward: number
  unlocked: boolean
  requirementType: string
  requirementValue: number
}

// Utility functions
function cn(...classes: string[]) {
  return classes.filter(Boolean).join(' ')
}

function calculateLevel(xp: number): number {
  // Level formula: each level requires 100 * level XP
  let level = 1
  let xpRequired = 100
  let totalRequired = 0
  
  while (totalRequired + xpRequired <= xp) {
    totalRequired += xpRequired
    level++
    xpRequired = level * 100
  }
  
  return level
}

function getXPProgress(xp: number): { current: number; required: number; percentage: number } {
  let level = 1
  let xpRequired = 100
  let totalRequired = 0
  
  while (totalRequired + xpRequired <= xp) {
    totalRequired += xpRequired
    level++
    xpRequired = level * 100
  }
  
  const current = xp - totalRequired
  const required = xpRequired
  const percentage = Math.round((current / required) * 100)
  
  return { current, required, percentage }
}

// XP Particle Effect
function XPCountup({ value, label }: { value: number; label: string }) {
  const [displayValue, setDisplayValue] = useState(0)
  
  useEffect(() => {
    const duration = 1000
    const steps = 30
    const increment = value / steps
    let current = 0
    
    const timer = setInterval(() => {
      current += increment
      if (current >= value) {
        setDisplayValue(value)
        clearInterval(timer)
      } else {
        setDisplayValue(Math.floor(current))
      }
    }, duration / steps)
    
    return () => clearInterval(timer)
  }, [value])
  
  return (
    <div className="text-center">
      <div className="text-3xl font-bold" style={{ color: 'hsl(var(--xp-gold))' }}>
        {(displayValue || 0).toLocaleString()}
      </div>
      <div className="text-sm text-muted-foreground">{label}</div>
    </div>
  )
}

// Achievement Card Component
function AchievementCard({ achievement, unlocked }: { achievement: Achievement; unlocked: boolean }) {
  const iconMap: Record<string, React.ReactNode> = {
    'star': <Star className="w-6 h-6" />,
    'zap': <Zap className="w-6 h-6" />,
    'award': <Award className="w-6 h-6" />,
    'book-open': <BookOpen className="w-6 h-6" />,
    'graduation-cap': <GraduationCap className="w-6 h-6" />,
    'certificate': <Award className="w-6 h-6" />,
    'flame': <Flame className="w-6 h-6" />,
    'trophy': <Trophy className="w-6 h-6" />,
    'check-circle': <CheckCircle className="w-6 h-6" />,
    'target': <Target className="w-6 h-6" />,
    'crown': <Crown className="w-6 h-6" />
  }
  
  return (
    <div 
      className={cn(
        "relative p-4 rounded-xl border transition-all duration-300",
        unlocked 
          ? "bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200 shadow-md" 
          : "bg-muted/50 border-border opacity-60 grayscale"
      )}
    >
      <div className={cn(
        "w-12 h-12 rounded-full flex items-center justify-center mb-3",
        unlocked ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white" : "bg-muted text-muted-foreground"
      )}>
        {iconMap[achievement.icon] || <Star className="w-6 h-6" />}
      </div>
      <h4 className="font-semibold text-sm mb-1">{achievement.name}</h4>
      <p className="text-xs text-muted-foreground">{achievement.description}</p>
      {unlocked && (
        <div className="flex items-center gap-1 mt-2 text-[10px] font-bold text-amber-600">
          <Zap className="w-2.5 h-2.5" />
          +{(achievement.xpReward || 0).toLocaleString()} XP
        </div>
      )}
      {!unlocked && (
        <div className="absolute top-2 right-2">
          <Lock className="w-4 h-4 text-muted-foreground" />
        </div>
      )}
    </div>
  )
}

// XP Bar Component
function XPBar({ xp }: { xp: number }) {
  const progress = getXPProgress(xp)
  
  return (
    <div className="w-full">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-muted-foreground">Уровень {progress.current > 0 ? calculateLevel(xp) : 1}</span>
        <span className="text-muted-foreground">{(progress.current || 0).toLocaleString()}/{(progress.required || 0).toLocaleString()} XP</span>
      </div>
      <div className="h-3 bg-muted rounded-full overflow-hidden">
        <div 
          className="xp-bar h-full rounded-full transition-all duration-500"
          style={{ width: `${progress.percentage}%` }}
        />
      </div>
    </div>
  )
}

// Streak Display
function StreakDisplay({ streak }: { streak: number }) {
  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/30">
      <Flame className="w-5 h-5 streak-fire" />
      <span className="font-bold text-lg">{(streak || 0).toLocaleString()}</span>
      <span className="text-sm text-muted-foreground">дн. подряд</span>
    </div>
  )
}

// Level Badge
function LevelBadge({ level }: { level: number }) {
  return (
    <div className="level-badge px-4 py-2 rounded-full flex items-center gap-2">
      <Crown className="w-5 h-5 text-white" />
      <span className="font-bold text-white">{(level || 1).toLocaleString()} уровень</span>
    </div>
  )
}

// Course Card Component
function CourseCard({ 
  course, 
  progress,
  onClick 
}: { 
  course: Course; 
  progress?: number;
  onClick: () => void 
}) {
  const difficultyColors: Record<string, string> = {
    beginner: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    intermediate: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    advanced: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
  }
  
  const difficultyLabels: Record<string, string> = {
    beginner: 'новичок',
    intermediate: 'средний',
    advanced: 'продвинутый'
  }
  
  return (
    <div 
      onClick={onClick}
      className="group cursor-pointer bg-card rounded-2xl border border-border overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
    >
      <div className="relative h-40 overflow-hidden">
        <img 
          src={course.thumbnailUrl} 
          alt={course.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-3 left-3 right-3">
          <span className={cn("px-2 py-1 rounded-full text-xs font-medium", difficultyColors[course.difficulty])}>
            {difficultyLabels[course.difficulty] || course.difficulty}
          </span>
        </div>
        {progress !== undefined && progress > 0 && (
          <div className="absolute top-3 right-3">
            <div className="bg-white/90 dark:bg-black/90 rounded-full px-3 py-1 text-xs font-semibold">
              {progress}% завершено
            </div>
          </div>
        )}
      </div>
      
      <div className="p-4">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
          <span className="flex items-center gap-1">
            <BookOpen className="w-3 h-3" />
            {(course.totalLessons || 0).toLocaleString()} уроков
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Zap className="w-3 h-3" style={{ color: 'hsl(var(--xp-gold))' }} />
            {(course.totalXp || 0).toLocaleString()} XP
          </span>
        </div>
        
        <h3 className="font-semibold text-lg mb-2 line-clamp-2">{course.title}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2">{course.description}</p>
        
        {progress !== undefined && progress > 0 && (
          <div className="mt-4">
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-primary to-secondary rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
        
        <div className="mt-4 flex items-center text-primary font-medium text-sm group-hover:translate-x-1 transition-transform">
          Начать обучение <ChevronRight className="w-4 h-4 ml-1" />
        </div>
      </div>
    </div>
  )
}

// Lesson Item Component
function LessonItem({ 
  lesson, 
  status, 
  index,
  onClick 
}: { 
  lesson: Lesson; 
  status: string;
  index: number;
  onClick: () => void 
}) {
  const typeIcons: Record<string, React.ReactNode> = {
    reading: <BookOpen className="w-4 h-4" />,
    quiz: <CheckCircle className="w-4 h-4" />,
    video: <Play className="w-4 h-4" />,
    interactive: <Sparkles className="w-4 h-4" />
  }
  
  const typeLabels: Record<string, string> = {
    reading: 'чтение',
    quiz: 'тест',
    video: 'видео',
    interactive: 'интерактив'
  }
  
  return (
    <button
      onClick={onClick}
      disabled={status === 'locked'}
      className={cn(
        "w-full flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 text-left",
        status === 'completed' 
          ? "bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-800" 
          : status === 'in_progress'
          ? "bg-primary/5 border-primary/20 hover:border-primary/40"
          : status === 'locked'
          ? "bg-muted/50 border-border opacity-50 cursor-not-allowed"
          : "bg-card border-border hover:border-primary/30 hover:shadow-sm"
      )}
    >
      <div className={cn(
        "w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold",
        status === 'completed' 
          ? "bg-green-500 text-white" 
          : status === 'in_progress'
          ? "bg-primary text-white"
          : status === 'locked'
          ? "bg-muted text-muted-foreground"
          : "bg-muted text-muted-foreground"
      )}>
        {status === 'completed' ? <CheckCircle className="w-5 h-5" /> : 
         status === 'locked' ? <Lock className="w-4 h-4" /> :
         index + 1}
      </div>
      
      <div className="flex-1 min-w-0">
        <h4 className="font-medium truncate">{lesson.title}</h4>
        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
          <span className="flex items-center gap-1">
            {typeIcons[lesson.lessonType]}
            {typeLabels[lesson.lessonType] || lesson.lessonType}
          </span>
          <span className="flex items-center gap-1">
            <Zap className="w-3 h-3" style={{ color: 'hsl(var(--xp-gold))' }} />
            {(lesson.xpReward || 0).toLocaleString()} XP
          </span>
        </div>
      </div>
      
      {status !== 'locked' && (
        <ChevronRight className="w-5 h-5 text-muted-foreground" />
      )}
    </button>
  )
}

// Quiz Component
function QuizComponent({ lesson, onComplete }: { lesson: Lesson; onComplete: (score: number) => void }) {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [showResult, setShowResult] = useState(false)
  
  // Generate quiz questions based on lesson content
  const questions = [
    {
      question: "Что такое JavaScript?",
      options: [
        "Язык программирования для веб-страниц",
        "Тип кофе",
        "Система управления базами данных",
        "Операционная система"
      ],
      correct: 0
    },
    {
      question: "Какое ключевое слово объявляет константу в JavaScript?",
      options: ["var", "let", "const", "define"],
      correct: 2
    },
    {
      question: "Что делает console.log()?",
      options: [
        "Выводит сообщения в консоль браузера",
        "Создает новую веб-страницу",
        "Удаляет историю браузера",
        "Отправляет электронные письма"
      ],
      correct: 0
    },
    {
      question: "Что из этого НЕ является типом данных JavaScript?",
      options: ["String", "Boolean", "Integer", "Array"],
      correct: 2
    },
    {
      question: "Как написать комментарий в JavaScript?",
      options: [
        "// Это комментарий",
        "<!-- Это комментарий -->",
        "# Это комментарий",
        "** Это комментарий **"
      ],
      correct: 0
    }
  ]
  
  const handleAnswer = () => {
    if (selectedAnswer === questions[currentQuestion].correct) {
      setScore(score + 1)
    }
    
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
      setSelectedAnswer(null)
    } else {
      const finalScore = Math.round(((score + (selectedAnswer === questions[currentQuestion].correct ? 1 : 0)) / questions.length) * 100)
      setShowResult(true)
      setTimeout(() => onComplete(finalScore), 2000)
    }
  }
  
  if (showResult) {
    return (
      <div className="text-center py-12">
        <div className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center bg-gradient-to-br from-primary to-secondary">
          <Trophy className="w-12 h-12 text-white" />
        </div>
        <h3 className="text-2xl font-bold mb-2">Тест пройден!</h3>
        <p className="text-4xl font-bold mb-2" style={{ color: 'hsl(var(--primary))' }}>{score}/{questions.length}</p>
        <p className="text-muted-foreground">Ваш результат: {Math.round((score/questions.length)*100)}%!</p>
      </div>
    )
  }
  
  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <div className="flex justify-between text-sm text-muted-foreground mb-2">
          <span>Вопрос {currentQuestion + 1} из {questions.length}</span>
          <span>Счет: {score}</span>
        </div>
        <div className="h-1 bg-muted rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>
      
      <h3 className="text-xl font-semibold mb-6">{questions[currentQuestion].question}</h3>
      
      <div className="space-y-3 mb-6">
        {questions[currentQuestion].options.map((option, index) => (
          <button
            key={index}
            onClick={() => setSelectedAnswer(index)}
            className={cn(
              "w-full p-4 rounded-xl border text-left transition-all",
              selectedAnswer === index 
                ? "border-primary bg-primary/10" 
                : "border-border hover:border-primary/30"
            )}
          >
            <span className="flex items-center gap-3">
              <span className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium",
                selectedAnswer === index ? "bg-primary text-white" : "bg-muted"
              )}>
                {String.fromCharCode(65 + index)}
              </span>
              {option}
            </span>
          </button>
        ))}
      </div>
      
      <button
        onClick={handleAnswer}
        disabled={selectedAnswer === null}
        className="w-full py-4 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {currentQuestion < questions.length - 1 ? 'Следующий вопрос' : 'Завершить тест'}
      </button>
    </div>
  )
}

// Main App Component
function App() {
  const { user, isLoading: authLoading, isAuthenticated, login, logout } = useAuth()
  const [currentView, setCurrentView] = useState<'home' | 'course' | 'lesson' | 'dashboard'>('home')
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null)
  const [courses, setCourses] = useState<Course[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [userStats, setUserStats] = useState<UserStats | null>(null)
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [courseProgress, setCourseProgress] = useState<Record<string, number>>({})
  const [lessonProgress, setLessonProgress] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [showAchievement, setShowAchievement] = useState<Achievement | null>(null)
  const [earnedXP, setEarnedXP] = useState(0)
  
  // Load courses
  useEffect(() => {
    async function loadCourses() {
      try {
        const data = await blink.db.courses.list({ orderBy: { createdAt: 'desc' } })
        setCourses(data as Course[])
      } catch (error) {
        console.error('Error loading courses:', error)
      }
    }
    loadCourses()
  }, [])
  
  // Load user data when authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false)
      return
    }
    
    async function loadUserData() {
      try {
        // Load user stats
        const stats = await blink.db.userStats.list({ where: { userId: user?.id } })
        if (stats.length === 0) {
          // Create new user stats
          await blink.db.userStats.create({
            id: `stats_${user?.id}`,
            userId: user?.id || '',
            totalXp: 0,
            level: 1,
            currentStreak: 0,
            longestStreak: 0,
            lessonsCompleted: 0,
            coursesCompleted: 0
          })
          setUserStats({
            userId: user?.id || '',
            totalXp: 0,
            level: 1,
            currentStreak: 0,
            longestStreak: 0,
            lessonsCompleted: 0,
            coursesCompleted: 0
          })
        } else {
          setUserStats(stats[0] as UserStats)
        }
        
        // Load achievements
        const allAchievements = await blink.db.achievements.list()
        const userAchievements = await blink.db.userAchievements.list({ where: { userId: user?.id } })
        const unlockedIds = new Set(userAchievements.map((ua: any) => ua.achievementId))
        
        setAchievements((allAchievements as Achievement[]).map((a: any) => ({
          ...a,
          unlocked: unlockedIds.has(a.id)
        })))
        
        // Load course progress
        const progress = await blink.db.userProgress.list({ where: { userId: user?.id } })
        const progressMap: Record<string, string> = {}
        const courseProgressMap: Record<string, number> = {}
        
        progress.forEach((p: any) => {
          progressMap[p.lessonId] = p.status
          
          // Calculate course progress
          if (p.status === 'completed') {
            if (!courseProgressMap[p.courseId]) {
              courseProgressMap[p.courseId] = 0
            }
            courseProgressMap[p.courseId]++
          }
        })
        
        setLessonProgress(progressMap)
        
        // Calculate percentage for each course
        for (const courseId in courseProgressMap) {
          const courseLessons = lessons.filter((l: any) => l.courseId === courseId)
          if (courseLessons.length > 0) {
            courseProgressMap[courseId] = Math.round((courseProgressMap[courseId] / courseLessons.length) * 100)
          }
        }
        setCourseProgress(courseProgressMap)
        
      } catch (error) {
        console.error('Error loading user data:', error)
      } finally {
        setLoading(false)
      }
    }
    
    loadUserData()
  }, [isAuthenticated, user?.id])
  
  // Load lessons when course selected
  useEffect(() => {
    if (!selectedCourse) return
    
    async function loadLessons() {
      try {
        const data = await blink.db.lessons.list({ 
          where: { courseId: selectedCourse.id },
          orderBy: { orderIndex: 'asc' }
        })
        setLessons(data as Lesson[])
      } catch (error) {
        console.error('Error loading lessons:', error)
      }
    }
    
    loadLessons()
  }, [selectedCourse])
  
  // Check for new achievements
  useEffect(() => {
    if (!userStats || !isAuthenticated) return
    
    const newAchievements: Achievement[] = []
    
    achievements.forEach(ach => {
      if (ach.unlocked) return
      
      let shouldUnlock = false
      
      switch (ach.requirementType) {
        case 'lessons':
          shouldUnlock = userStats.lessonsCompleted >= (ach.requirementValue || 0)
          break
        case 'courses':
          shouldUnlock = userStats.coursesCompleted >= (ach.requirementValue || 0)
          break
        case 'streak':
          shouldUnlock = userStats.currentStreak >= (ach.requirementValue || 0)
          break
        case 'totalXp':
          shouldUnlock = userStats.totalXp >= (ach.requirementValue || 0)
          break
      }
      
      if (shouldUnlock) {
        newAchievements.push(ach)
      }
    })
    
    if (newAchievements.length > 0) {
      setShowAchievement(newAchievements[0])
    }
  }, [userStats])
  
  const handleCourseClick = (course: Course) => {
    setSelectedCourse(course)
    setCurrentView('course')
  }
  
  const handleLessonClick = async (lesson: Lesson) => {
    const status = lessonProgress[lesson.id]
    if (status === 'locked') return
    
    setSelectedLesson(lesson)
    setCurrentView('lesson')
    window.scrollTo(0, 0)
    
    // Mark as in progress if not started
    if (!status || status === 'not_started') {
      try {
        await blink.db.userProgress.upsert({
          id: `progress_${user?.id}_${lesson.id}`,
          userId: user?.id || '',
          lessonId: lesson.id,
          courseId: lesson.courseId,
          status: 'in_progress'
        })
        setLessonProgress(prev => ({ ...prev, [lesson.id]: 'in_progress' }))
      } catch (error) {
        console.error('Error updating progress:', error)
      }
    }
  }
  
  const handleLessonComplete = async (score?: number) => {
    if (!selectedLesson || !user) return
    
    try {
      const xpEarned = selectedLesson.xpReward || 10
      
      // Update lesson progress
      await blink.db.userProgress.upsert({
        id: `progress_${user.id}_${selectedLesson.id}`,
        userId: user.id,
        lessonId: selectedLesson.id,
        courseId: selectedLesson.courseId,
        status: 'completed',
        score: score || 100,
        completedAt: new Date().toISOString()
      })
      
      setLessonProgress(prev => ({ ...prev, [selectedLesson.id]: 'completed' }))
      
      // Update user stats
      if (userStats) {
        const newXP = userStats.totalXp + xpEarned
        const newLevel = calculateLevel(newXP)
        const today = new Date().toISOString().split('T')[0]
        const lastActivity = userStats.lastActivityDate
        let newStreak = userStats.currentStreak
        
        if (lastActivity) {
          const lastDate = new Date(lastActivity)
          const todayDate = new Date(today)
          const diffDays = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24))
          
          if (diffDays === 1) {
            newStreak++
          } else if (diffDays > 1) {
            newStreak = 1
          }
        } else {
          newStreak = 1
        }
        
        await blink.db.userStats.update(`stats_${user.id}`, {
          totalXp: newXP,
          level: newLevel,
          currentStreak: newStreak,
          longestStreak: Math.max(newStreak, userStats.longestStreak),
          lessonsCompleted: userStats.lessonsCompleted + 1,
          lastActivityDate: today,
          updatedAt: new Date().toISOString()
        })
        
        setUserStats({
          ...userStats,
          totalXp: newXP,
          level: newLevel,
          currentStreak: newStreak,
          longestStreak: Math.max(newStreak, userStats.longestStreak),
          lessonsCompleted: userStats.lessonsCompleted + 1
        })
        
        setEarnedXP(xpEarned)
      }
      
      // Check if course is completed
      const courseLessons = lessons.filter((l: any) => l.courseId === selectedLesson.courseId)
      const completedLessons = courseLessons.filter((l: any) => lessonProgress[l.id] === 'completed').length + 1
      
      if (completedLessons === courseLessons.length && userStats) {
        await blink.db.userStats.update(`stats_${user.id}`, {
          coursesCompleted: userStats.coursesCompleted + 1
        })
        setUserStats(prev => prev ? { ...prev, coursesCompleted: prev.coursesCompleted + 1 } : null)
      }
      
    } catch (error) {
      console.error('Error completing lesson:', error)
    }
  }
  
  // Get lesson status
  const getLessonStatus = (lesson: Lesson, index: number): string => {
    if (lessonProgress[lesson.id]) return lessonProgress[lesson.id]
    
    // First lesson is always available
    if (index === 0) return 'not_started'
    
    // Check if previous lesson is completed
    const prevLesson = lessons[index - 1]
    if (prevLesson && lessonProgress[prevLesson.id] === 'completed') {
      return 'not_started'
    }
    
    return 'locked'
  }
  
  // Render achievement popup
  const renderAchievementPopup = () => {
    if (!showAchievement) return null
    
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowAchievement(null)} />
        <div className="relative bg-card rounded-2xl p-8 max-w-sm w-full text-center animate-bounce-in shadow-2xl">
          <button 
            onClick={() => setShowAchievement(null)}
            className="absolute top-3 right-3 p-1 rounded-full hover:bg-muted"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
            <Award className="w-10 h-10 text-white" />
          </div>
          
          <h3 className="text-xl font-bold mb-2">Достижение получено!</h3>
          <h4 className="text-2xl font-bold text-primary mb-2">{showAchievement.name}</h4>
          <p className="text-muted-foreground mb-4">{showAchievement.description}</p>
          
          <div className="flex items-center justify-center gap-2 text-amber-600 font-semibold">
            <Zap className="w-5 h-5" />
            +{(showAchievement.xpReward || 0).toLocaleString()} XP
          </div>
        </div>
      </div>
    )
  }
  
  // Login screen
  if (!isAuthenticated && !authLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="fixed inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-100 via-background to-teal-100" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
        </div>
        
        <header className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-xl">Adaptify Learn</span>
          </div>
        </header>
        
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-lg w-full text-center">
            <div className="mb-8 animate-float">
              <div className="w-32 h-32 mx-auto rounded-3xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-2xl">
                <GraduationCap className="w-16 h-16 text-white" />
              </div>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Учись умнее, <span className="text-primary">прокачивайся</span>
            </h1>
            
            <p className="text-lg text-muted-foreground mb-8">
              Адаптивное обучение с элементами геймификации. Зарабатывай XP, открывай достижения и осваивай новые навыки через интерактивные курсы.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={login}
                className="px-8 py-4 rounded-xl bg-primary text-white font-semibold text-lg hover:bg-primary/90 transition-all hover:shadow-lg hover:shadow-primary/25 hover:-translate-y-1"
              >
                Начать обучение бесплатно
              </button>
            </div>
            
            <div className="mt-12 grid grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">5+</div>
                <div className="text-sm text-muted-foreground">Курсов</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-secondary">50+</div>
                <div className="text-sm text-muted-foreground">Уроков</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold" style={{ color: 'hsl(var(--xp-gold))' }}>1600+</div>
                <div className="text-sm text-muted-foreground">XP доступно</div>
              </div>
            </div>
          </div>
        </main>
        
        <Footer />
        <Toaster />
      </div>
    )
  }
  
  // Loading state
  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Загрузка...</p>
        </div>
      </div>
    )
  }
  
  // Main app layout
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-muted"
              >
                <Menu className="w-6 h-6" />
              </button>
              
              <button 
                onClick={() => { setCurrentView('home'); setSelectedCourse(null); }}
                className="flex items-center gap-3 cursor-pointer"
              >
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-lg hidden sm:block">Adaptify Learn</span>
              </button>
            </div>
            
            <div className="flex items-center gap-4">
              {userStats && (
                <>
                  <StreakDisplay streak={userStats.currentStreak} />
                  <LevelBadge level={userStats.level} />
                </>
              )}
              
              <button
                onClick={() => setCurrentView('dashboard')}
                className="p-2 rounded-lg hover:bg-muted"
              >
                <User className="w-5 h-5" />
              </button>
              
              <button
                onClick={logout}
                className="p-2 rounded-lg hover:bg-muted"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>
      
      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-background">
          <div className="p-4 border-b flex items-center justify-between">
            <span className="font-bold">Меню</span>
            <button onClick={() => setMobileMenuOpen(false)}>
              <X className="w-6 h-6" />
            </button>
          </div>
          <nav className="p-4 space-y-2">
            <button
              onClick={() => { setCurrentView('home'); setMobileMenuOpen(false); }}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted"
            >
              <Home className="w-5 h-5" />
              Главная
            </button>
            <button
              onClick={() => { setCurrentView('dashboard'); setMobileMenuOpen(false); }}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted"
            >
              <User className="w-5 h-5" />
              Профиль
            </button>
          </nav>
        </div>
      )}
      
      <main className="container mx-auto px-4 py-8">
        {/* Home View */}
        {currentView === 'home' && (
          <div>
            {/* Hero Section */}
            <div className="relative mb-12 p-8 md:p-12 rounded-3xl overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-secondary/10" />
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent" />
              
              <div className="relative z-10">
                <h1 className="text-3xl md:text-4xl font-bold mb-4">
                  С возвращением, <span className="text-primary">{user?.displayName || 'Ученик'}</span>!
                </h1>
                <p className="text-muted-foreground text-lg mb-6">
                  Продолжайте ваше обучение. Вы отлично справляетесь!
                </p>
                
                {userStats && (
                  <div className="flex flex-wrap gap-6">
                    <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-card border">
                      <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                        <Zap className="w-5 h-5 text-amber-600" />
                      </div>
                      <div>
                        <div className="text-xl font-bold">{(userStats.totalXp || 0).toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground">Всего XP</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-card border">
                      <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <div className="text-xl font-bold">{(userStats.lessonsCompleted || 0).toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground">Уроков пройдено</div>
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-[200px]">
                      <XPBar xp={userStats.totalXp} />
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* Courses Grid */}
            <h2 className="text-2xl font-bold mb-6">Доступные курсы</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course, index) => (
                <div 
                  key={course.id}
                  className="animate-slide-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <CourseCard 
                    course={course}
                    progress={courseProgress[course.id]}
                    onClick={() => handleCourseClick(course)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Course View */}
        {currentView === 'course' && selectedCourse && (
          <div>
            <button
              onClick={() => { setCurrentView('home'); setSelectedCourse(null); }}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
              Назад к курсам
            </button>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Course Info */}
              <div className="lg:col-span-2">
                <div className="relative h-64 rounded-2xl overflow-hidden mb-6">
                  <img 
                    src={selectedCourse.thumbnailUrl}
                    alt={selectedCourse.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6">
                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-white/20 text-white backdrop-blur-sm">
                      {selectedCourse.category}
                    </span>
                  </div>
                </div>
                
                <h1 className="text-3xl font-bold mb-4">{selectedCourse.title}</h1>
                <p className="text-muted-foreground mb-6">{selectedCourse.description}</p>
                
                <div className="flex flex-wrap gap-4 mb-8">
                  <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted">
                    <BookOpen className="w-5 h-5" />
                    <span>{(selectedCourse.totalLessons || 0).toLocaleString()} уроков</span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted">
                    <Zap className="w-5 h-5" style={{ color: 'hsl(var(--xp-gold))' }} />
                    <span>{(selectedCourse.totalXp || 0).toLocaleString()} XP</span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted">
                    <Trophy className="w-5 h-5" />
                    <span className="capitalize">{
                      selectedCourse.difficulty === 'beginner' ? 'новичок' :
                      selectedCourse.difficulty === 'intermediate' ? 'средний' :
                      'продвинутый'
                    }</span>
                  </div>
                </div>
                
                {/* Lessons List */}
                <h2 className="text-xl font-bold mb-4">Содержание курса</h2>
                <div className="space-y-3">
                  {lessons.map((lesson, index) => (
                    <LessonItem
                      key={lesson.id}
                      lesson={lesson}
                      index={index}
                      status={getLessonStatus(lesson, index)}
                      onClick={() => handleLessonClick(lesson)}
                    />
                  ))}
                </div>
              </div>
              
              {/* Sidebar */}
              <div className="lg:col-span-1">
                <div className="sticky top-24">
                  <div className="bg-card rounded-2xl border p-6 mb-6">
                    <h3 className="font-semibold mb-4">Ваш прогресс</h3>
                    
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-muted-foreground">Завершение курса</span>
                        <span className="font-medium">{courseProgress[selectedCourse.id] || 0}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all duration-500"
                          style={{ width: `${courseProgress[selectedCourse.id] || 0}%` }}
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 rounded-lg bg-muted">
                        <div className="text-2xl font-bold text-primary">
                          {lessons.filter((l: any) => lessonProgress[l.id] === 'completed').length}
                        </div>
                        <div className="text-xs text-muted-foreground">Пройдено</div>
                      </div>
                      <div className="text-center p-3 rounded-lg bg-muted">
                        <div className="text-2xl font-bold text-muted-foreground">
                          {lessons.filter((l: any) => !lessonProgress[l.id] || lessonProgress[l.id] === 'not_started').length}
                        </div>
                        <div className="text-xs text-muted-foreground">Осталось</div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Next Lesson */}
                  {(() => {
                    const nextLesson = lessons.find((l: any, idx: number) => 
                      getLessonStatus(l, idx) === 'not_started'
                    )
                    if (!nextLesson) return null
                    
                    const nextIndex = lessons.findIndex((l: any) => l.id === nextLesson.id)
                    
                    return (
                      <button
                        onClick={() => handleLessonClick(nextLesson)}
                        className="w-full p-4 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
                      >
                        <Play className="w-5 h-5" />
                        Продолжить обучение
                      </button>
                    )
                  })()}
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Lesson View */}
        {currentView === 'lesson' && selectedLesson && (
          <div>
            <button
              onClick={() => { setCurrentView('course'); setSelectedLesson(null); }}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
              Назад к курсу
            </button>
            
            {/* XP Earned Notification */}
            {earnedXP > 0 && (
              <div className="mb-6 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex items-center justify-between animate-slide-up">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold">Урок пройден!</div>
                    <div className="text-sm text-muted-foreground">Отличная работа по завершению этого урока</div>
                  </div>
                </div>
                <div className="text-2xl font-bold text-amber-600">+{earnedXP} XP</div>
              </div>
            )}
            
            <div className="max-w-3xl mx-auto">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <span className="text-sm text-muted-foreground capitalize">{selectedLesson.lessonType}</span>
                  <h1 className="text-3xl font-bold">{selectedLesson.title}</h1>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-50 dark:bg-amber-950/30">
                  <Zap className="w-5 h-5 text-amber-500" />
                  <span className="font-semibold">+{(selectedLesson.xpReward || 0).toLocaleString()} XP</span>
                </div>
              </div>
              
              {selectedLesson.lessonType === 'quiz' ? (
                <QuizComponent 
                  lesson={selectedLesson} 
                  onComplete={handleLessonComplete}
                />
              ) : (
                <>
                  <div className="prose prose-lg dark:prose-invert max-w-none">
                    {(() => {
                      const lines = selectedLesson.content?.split('\n') || []
                      const elements: React.ReactNode[] = []
                      let inCodeBlock = false
                      let codeLines: string[] = []

                      for (let i = 0; i < lines.length; i++) {
                        const line = lines[i]

                        if (line.startsWith('```')) {
                          if (inCodeBlock) {
                            elements.push(
                              <pre key={`code-${i}`} className="bg-muted p-4 rounded-lg overflow-x-auto my-4 font-mono text-sm border">
                                <code>{codeLines.join('\n')}</code>
                              </pre>
                            )
                            codeLines = []
                            inCodeBlock = false
                          } else {
                            inCodeBlock = true
                          }
                          continue
                        }

                        if (inCodeBlock) {
                          codeLines.push(line)
                          continue
                        }

                        if (line.startsWith('## ')) {
                          elements.push(<h2 key={i} className="text-2xl font-bold mt-8 mb-4 border-b pb-2">{line.replace('## ', '')}</h2>)
                        } else if (line.startsWith('### ')) {
                          elements.push(<h3 key={i} className="text-xl font-semibold mt-6 mb-3">{line.replace('### ', '')}</h3>)
                        } else if (line.match(/^\s*[-*]\s/)) {
                          elements.push(<li key={i} className="ml-6 mb-1 list-disc">{line.replace(/^\s*[-*]\s/, '')}</li>)
                        } else if (line.trim()) {
                          // Support bold text
                          const parts = line.split(/(\*\*.*?\*\*)/g).map((part, pIdx) => {
                            if (part.startsWith('**') && part.endsWith('**')) {
                              return <strong key={pIdx}>{part.slice(2, -2)}</strong>
                            }
                            return part
                          })
                          elements.push(<p key={i} className="mb-4 leading-relaxed">{parts}</p>)
                        } else {
                          elements.push(<div key={i} className="h-2" />)
                        }
                      }
                      return elements
                    })()}
                  </div>
                  
                  <div className="mt-8 flex justify-center">
                    <button
                      onClick={() => handleLessonComplete(100)}
                      className="px-8 py-4 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-all flex items-center gap-2"
                    >
                      <CheckCircle className="w-5 h-5" />
                      Отметить как выполненный
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
        
        {/* Dashboard View */}
        {currentView === 'dashboard' && userStats && (
          <div>
            <h1 className="text-3xl font-bold mb-8">Ваш профиль</h1>
            
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-card rounded-2xl border p-6">
                <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center mb-4">
                  <Zap className="w-6 h-6 text-amber-600" />
                </div>
                <div className="text-3xl font-bold mb-1">{(userStats.totalXp || 0).toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Всего заработано XP</div>
              </div>
              
              <div className="bg-card rounded-2xl border p-6">
                <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mb-4">
                  <Crown className="w-6 h-6 text-purple-600" />
                </div>
                <div className="text-3xl font-bold mb-1">{(userStats.level || 1).toLocaleString()} уровень</div>
                <div className="text-sm text-muted-foreground">Текущий уровень</div>
              </div>
              
              <div className="bg-card rounded-2xl border p-6">
                <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <div className="text-3xl font-bold mb-1">{(userStats.lessonsCompleted || 0).toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Уроков завершено</div>
              </div>
              
              <div className="bg-card rounded-2xl border p-6">
                <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-950/30 flex items-center justify-center mb-4">
                  <Flame className="w-6 h-6 text-orange-600" />
                </div>
                <div className="text-3xl font-bold mb-1">{(userStats.currentStreak || 0).toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Серия дней</div>
              </div>
            </div>
            
            {/* XP Progress */}
            <div className="bg-card rounded-2xl border p-6 mb-8">
              <h2 className="text-xl font-bold mb-4">Прогресс уровня</h2>
              <XPBar xp={userStats.totalXp} />
              <p className="text-sm text-muted-foreground mt-4">
                {(getXPProgress(userStats.totalXp).current || 0).toLocaleString()} / {(getXPProgress(userStats.totalXp).required || 0).toLocaleString()} XP до следующего уровня
              </p>
            </div>
            
            {/* Achievements */}
            <div className="bg-card rounded-2xl border p-6">
              <h2 className="text-xl font-bold mb-4">Достижения</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {achievements.map((achievement) => (
                  <AchievementCard 
                    key={achievement.id} 
                    achievement={achievement} 
                    unlocked={achievement.unlocked} 
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
      
      <Footer />
      {renderAchievementPopup()}
      <Toaster />
    </div>
  )
}

export default App