// Real screens and recordings of the app. The dark/light sets and the videos come from the demo build
// (mock data); the diary shots are Lívia Santos, the demo colaboradora of Alvorada Verde (real Supabase data).
import darkNotices from '../../assets/landing/dark-avisos.jpg'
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
import tourPoster from '../../assets/landing/video/poster-tour.webp'
import libraryPoster from '../../assets/landing/video/poster-library.webp'
import procedurePoster from '../../assets/landing/video/poster-procedure.webp'
import noticesPoster from '../../assets/landing/video/poster-notices.webp'
import rolesPoster from '../../assets/landing/video/poster-roles.webp'
import footerActivityVideo from '../../assets/landing/video/footer-atividade.webm'
import footerProfileVideo from '../../assets/landing/video/footer-perfil.webm'
import footerSettingsVideo from '../../assets/landing/video/footer-configuracoes.webm'
import tileTour from '../../assets/landing/video/tile-tour.webp'
import tileLibrary from '../../assets/landing/video/tile-library.webp'
import tileProcedure from '../../assets/landing/video/tile-procedure.webp'
import tileNotices from '../../assets/landing/video/tile-notices.webp'
import tileRoles from '../../assets/landing/video/tile-roles.webp'
import tileActivity from '../../assets/landing/video/tile-atividade.webp'
import tileProfile from '../../assets/landing/video/tile-perfil.webp'
import tileSettings from '../../assets/landing/video/tile-configuracoes.webp'

export const screens = {
  darkNotices,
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

// The footer ribbon: short silent loops. Each tile shows a small still (`tile`) until it scrolls into
// view, and only then loads and plays its clip. The five main recordings are reused as-is, so the
// browser already has them; only the three short clips are extra.
export const reel = [
  { video: videos.tour, tile: tileTour },
  { video: footerActivityVideo, tile: tileActivity },
  { video: videos.library, tile: tileLibrary },
  { video: footerProfileVideo, tile: tileProfile },
  { video: videos.notices, tile: tileNotices },
  { video: footerSettingsVideo, tile: tileSettings },
  { video: videos.roles, tile: tileRoles },
  { video: videos.procedure, tile: tileProcedure },
]
