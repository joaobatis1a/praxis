// Real screens and recordings of the app. The dark/light sets and the videos come from the demo build
// (mock data); the diary shots are Lívia Santos, the demo colaboradora of Alvorada Verde (real Supabase data).
import darkDashboard from '../../assets/landing/dark-dashboard.jpg'
import darkLibrary from '../../assets/landing/dark-biblioteca.jpg'
import darkProcedures from '../../assets/landing/dark-procedimentos.jpg'
import darkNotices from '../../assets/landing/dark-avisos.jpg'
import darkRoles from '../../assets/landing/dark-cargos.jpg'
import lightDashboard from '../../assets/landing/light-dashboard.jpg'
import lightLibrary from '../../assets/landing/light-biblioteca.jpg'
import lightProcedures from '../../assets/landing/light-procedimentos.jpg'
import lightRoles from '../../assets/landing/light-cargos.jpg'
import diaryDashboard from '../../assets/landing/diario-dashboard.jpg'
import diaryVistoria from '../../assets/landing/diario-vistoria.jpg'
import diaryLibrary from '../../assets/landing/diario-biblioteca.jpg'
import diaryNotices from '../../assets/landing/diario-avisos.jpg'
import tourVideo from '../../assets/landing/video/tour.webm'
import libraryVideo from '../../assets/landing/video/library.webm'
import procedureVideo from '../../assets/landing/video/procedure.webm'
import noticesVideo from '../../assets/landing/video/notices.webm'
import rolesVideo from '../../assets/landing/video/roles.webm'
import tourPoster from '../../assets/landing/video/poster-tour.jpg'
import libraryPoster from '../../assets/landing/video/poster-library.jpg'
import procedurePoster from '../../assets/landing/video/poster-procedure.jpg'
import noticesPoster from '../../assets/landing/video/poster-notices.jpg'
import rolesPoster from '../../assets/landing/video/poster-roles.jpg'

export const screens = {
  darkDashboard,
  darkLibrary,
  darkProcedures,
  darkNotices,
  darkRoles,
  lightDashboard,
  lightLibrary,
  lightProcedures,
  lightRoles,
}

// the first day of Lívia Santos, one screen per moment
export const diary = {
  dashboard: diaryDashboard,
  vistoria: diaryVistoria,
  biblioteca: diaryLibrary,
  avisos: diaryNotices,
}

export const videos = {
  tour: tourVideo,
  library: libraryVideo,
  procedure: procedureVideo,
  notices: noticesVideo,
  roles: rolesVideo,
}

// first frames of the recordings, at the same scale, shown until each video plays
export const posters = {
  tour: tourPoster,
  library: libraryPoster,
  procedure: procedurePoster,
  notices: noticesPoster,
  roles: rolesPoster,
}
