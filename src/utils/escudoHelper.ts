import { ScoutedPlayer } from '../types';
import primeraLogoAsset from '../assets/images/primera_rfef_logo_1784843710889.jpg';
import segundaLogoAsset from '../assets/images/segunda_rfef_logo_1784843722537.jpg';

export const DEFAULT_TEAM_ESCUDOS: Record<string, string> = {
  'FC Barcelona': '/escudos/barcelona.svg',
  'Real Madrid': '/escudos/real-madrid.svg',
  'Athletic Club': '/escudos/athletic-club.svg',
  'Bilbao Athletic': 'https://cdn.resfu.com/img_data/equipos/348.png?size=120x&lossy=1',
  'Bilbao Ath.': 'https://cdn.resfu.com/img_data/equipos/348.png?size=120x&lossy=1',
  'FC Cartagena': 'https://cdn.resfu.com/img_data/equipos/643.png?size=120x&lossy=1',
  'Real Avilés': 'https://cdn.resfu.com/img_data/equipos/2096.png?size=120x&lossy=1',
  'Real Avilés Industrial': 'https://cdn.resfu.com/img_data/equipos/2096.png?size=120x&lossy=1',
  'Bayern de Múnich': '/escudos/bayern.svg',
  'Bayer Leverkusen': '/escudos/leverkusen.svg',
  'Arsenal FC': '/escudos/arsenal.svg',
  'Manchester City': '/escudos/manchester-city.svg',
  'FC Porto': '/escudos/porto.svg',
  'CF Talavera': '/escudos/talavera.svg',
  'CP Cacereño': 'https://cdn.resfu.com/img_data/equipos/602.png?size=120x&lossy=1',
  'Cacereño': 'https://cdn.resfu.com/img_data/equipos/602.png?size=120x&lossy=1',
  'Pontevedra CF': 'https://cdn.resfu.com/img_data/equipos/1997.png?size=120x&lossy=1',
  'Pontevedra': 'https://cdn.resfu.com/img_data/equipos/1997.png?size=120x&lossy=1',
  'CD Mirandés': 'https://cdn.resfu.com/img_data/equipos/1699.png?size=120x&lossy=1',
  'Mirandés': 'https://cdn.resfu.com/img_data/equipos/1699.png?size=120x&lossy=1',
  'Unionistas CF': 'https://cdn.resfu.com/img_data/equipos/54657.png?size=120x&lossy=1',
  'Unionistas de Salamanca': 'https://cdn.resfu.com/img_data/equipos/54657.png?size=120x&lossy=1',
  'Unionistas de Salamanca CF': 'https://cdn.resfu.com/img_data/equipos/54657.png?size=120x&lossy=1',
  'Unionistas': 'https://cdn.resfu.com/img_data/equipos/54657.png?size=120x&lossy=1',
  'AD Alcorcón': 'https://cdn.resfu.com/img_data/equipos/64.png?size=120x&lossy=1',
  'Alcorcón': 'https://cdn.resfu.com/img_data/equipos/64.png?size=120x&lossy=1',
  'Sporting Atlético': 'https://cdn.resfu.com/img_data/equipos/2124.png?size=120x&lossy=1',
  'Sporting de Gijón B': 'https://cdn.resfu.com/img_data/equipos/2124.png?size=120x&lossy=1',
  'Real Sporting': 'https://cdn.resfu.com/img_data/equipos/2124.png?size=120x&lossy=1',
  'Rayo Majadahonda': 'https://cdn.resfu.com/img_data/equipos/2078.png?size=120x&lossy=1',
  'CF Rayo Majadahonda': 'https://cdn.resfu.com/img_data/equipos/2078.png?size=120x&lossy=1',
  'Rayo Majadahonda CF': 'https://cdn.resfu.com/img_data/equipos/2078.png?size=120x&lossy=1',
  'Villarreal B': 'https://cdn.resfu.com/img_data/equipos/2716.png?size=120x&lossy=1',
  'Villarreal CF B': 'https://cdn.resfu.com/img_data/equipos/2716.png?size=120x&lossy=1',
  'Villarreal "B"': 'https://cdn.resfu.com/img_data/equipos/2716.png?size=120x&lossy=1',
  'Villarreal CF "B"': 'https://cdn.resfu.com/img_data/equipos/2716.png?size=120x&lossy=1',
  'Juventud Torremolinos CF': 'https://cdn.resfu.com/img_data/equipos/4770.png?size=120x&lossy=1',
  'Juventud Torremolinos': 'https://cdn.resfu.com/img_data/equipos/4770.png?size=120x&lossy=1',
  'Juventud de Torremolinos CF': 'https://cdn.resfu.com/img_data/equipos/4770.png?size=120x&lossy=1',
  'Torremolinos': 'https://cdn.resfu.com/img_data/equipos/4770.png?size=120x&lossy=1',
  'CD Coria': 'https://cdn.resfu.com/img_data/equipos/677.png?size=120x&lossy=1',
  'Coria': 'https://cdn.resfu.com/img_data/equipos/677.png?size=120x&lossy=1',
  'Club Deportivo Coria': 'https://cdn.resfu.com/img_data/equipos/677.png?size=120x&lossy=1',
  'Atlético Madrileño': 'https://cdn.resfu.com/img_data/equipos/323.png?size=120x&lossy=1',
  'Atletico Madrileño': 'https://cdn.resfu.com/img_data/equipos/323.png?size=120x&lossy=1',
  'Atlético de Madrid B': 'https://cdn.resfu.com/img_data/equipos/323.png?size=120x&lossy=1',
  'Atletico de Madrid B': 'https://cdn.resfu.com/img_data/equipos/323.png?size=120x&lossy=1',
  'At. Madrileño': 'https://cdn.resfu.com/img_data/equipos/323.png?size=120x&lossy=1',
  'CE Europa': 'https://cdn.resfu.com/img_data/equipos/8760.png?size=120x&lossy=1',
  'Club Esportiu Europa': 'https://cdn.resfu.com/img_data/equipos/8760.png?size=120x&lossy=1',
  'Europa': 'https://cdn.resfu.com/img_data/equipos/8760.png?size=120x&lossy=1',
  'Algeciras CF': 'https://cdn.resfu.com/img_data/equipos/166.png?size=120x&lossy=1',
  'Algeciras': 'https://cdn.resfu.com/img_data/equipos/166.png?size=120x&lossy=1',
  'RM Castilla': 'https://cdn.resfu.com/img_data/equipos/2170.png?size=120x&lossy=1',
  'Real Madrid Castilla': 'https://cdn.resfu.com/img_data/equipos/2170.png?size=120x&lossy=1',
  'Castilla': 'https://cdn.resfu.com/img_data/equipos/2170.png?size=120x&lossy=1',
  'CP Mijas Las Lagunas': 'https://cdn.resfu.com/img_data/equipos/8468.png?size=120x&lossy=1',
  'CP Mijas-Las Lagunas': 'https://cdn.resfu.com/img_data/equipos/8468.png?size=120x&lossy=1',
  'Mijas Las Lagunas': 'https://cdn.resfu.com/img_data/equipos/8468.png?size=120x&lossy=1',
  'CP Mijas': 'https://cdn.resfu.com/img_data/equipos/8468.png?size=120x&lossy=1',
  'Mijas': 'https://cdn.resfu.com/img_data/equipos/8468.png?size=120x&lossy=1',
  'Club Polideportivo Mijas Las Lagunas': 'https://cdn.resfu.com/img_data/equipos/8468.png?size=120x&lossy=1',
  'Real Oviedo Vetusta': 'https://cdn.resfu.com/img_data/equipos/4646.png?size=120x&lossy=1',
  'Oviedo Vetusta': 'https://cdn.resfu.com/img_data/equipos/4646.png?size=120x&lossy=1',
  'Vetusta': 'https://cdn.resfu.com/img_data/equipos/4646.png?size=120x&lossy=1',
  'Real Oviedo B': 'https://cdn.resfu.com/img_data/equipos/4646.png?size=120x&lossy=1',
  'Eibar B': 'https://cdn.resfu.com/img_data/equipos/958.png?size=120x&lossy=1',
  'SD Eibar B': 'https://cdn.resfu.com/img_data/equipos/958.png?size=120x&lossy=1',
  'Eibar "B"': 'https://cdn.resfu.com/img_data/equipos/958.png?size=120x&lossy=1',
  'SD Eibar': 'https://cdn.resfu.com/img_data/equipos/958.png?size=120x&lossy=1',
  'Eibar': 'https://cdn.resfu.com/img_data/equipos/958.png?size=120x&lossy=1',
  'Real Murcia CF': 'https://cdn.resfu.com/img_data/equipos/2113.png?size=120x&lossy=1',
  'Real Murcia': 'https://cdn.resfu.com/img_data/equipos/2113.png?size=120x&lossy=1',
  'Murcia': 'https://cdn.resfu.com/img_data/equipos/2113.png?size=120x&lossy=1',
  'CD Teruel': 'https://cdn.resfu.com/img_data/equipos/2485.png?size=120x&lossy=1',
  'C.D. Teruel': 'https://cdn.resfu.com/img_data/equipos/2485.png?size=120x&lossy=1',
  'Teruel': 'https://cdn.resfu.com/img_data/equipos/2485.png?size=120x&lossy=1',
  'Gimnàstic Tarragona': 'https://cdn.resfu.com/img_data/equipos/1228.png?size=120x&lossy=1',
  'Gimnàstic de Tarragona': 'https://cdn.resfu.com/img_data/equipos/1228.png?size=120x&lossy=1',
  'Gimnastic Tarragona': 'https://cdn.resfu.com/img_data/equipos/1228.png?size=120x&lossy=1',
  'Gimnastic de Tarragona': 'https://cdn.resfu.com/img_data/equipos/1228.png?size=120x&lossy=1',
  'Nàstic de Tarragona': 'https://cdn.resfu.com/img_data/equipos/1228.png?size=120x&lossy=1',
  'Nàstic': 'https://cdn.resfu.com/img_data/equipos/1228.png?size=120x&lossy=1',
  'Nastic': 'https://cdn.resfu.com/img_data/equipos/1228.png?size=120x&lossy=1',
  'SD Huesca': 'https://cdn.resfu.com/img_data/equipos/1339.png?size=120x&lossy=1',
  'S.D. Huesca': 'https://cdn.resfu.com/img_data/equipos/1339.png?size=120x&lossy=1',
  'Huesca': 'https://cdn.resfu.com/img_data/equipos/1339.png?size=120x&lossy=1',
  'Real Zaragoza': 'https://cdn.resfu.com/img_data/equipos/2136.png?size=120x&lossy=1',
  'Zaragoza': 'https://cdn.resfu.com/img_data/equipos/2136.png?size=120x&lossy=1',
};

// High-quality generic sports shield placeholder
export const ESCUDO_FALLBACK = '/escudos/default.svg'; // a blurred sports turf texture or we can use custom-designed CSS shield

export function getPlayerEscudoUrl(player: ScoutedPlayer): string {
  const teamNormal = player.equipo?.trim();

  // If team is FC Cartagena, override logo
  if (teamNormal && (teamNormal.toLowerCase().includes('cartagena') || teamNormal === 'FC Cartagena')) {
    return 'https://cdn.resfu.com/img_data/equipos/643.png?size=120x&lossy=1';
  }

  // If team is SD Huesca, override logo explicitly with 1339.png
  if (teamNormal && (teamNormal.toLowerCase().includes('huesca') || teamNormal === 'SD Huesca' || teamNormal === 'S.D. Huesca')) {
    return 'https://cdn.resfu.com/img_data/equipos/1339.png?size=120x&lossy=1';
  }

  // If team is Real Zaragoza, override logo
  if (teamNormal && (teamNormal.toLowerCase().includes('zaragoza') || teamNormal === 'Real Zaragoza')) {
    return 'https://cdn.resfu.com/img_data/equipos/2136.png?size=120x&lossy=1';
  }

  // If team is AD Alcorcón, override logo
  if (teamNormal && (teamNormal.toLowerCase().includes('alcorcón') || teamNormal.toLowerCase().includes('alcorcon'))) {
    return 'https://cdn.resfu.com/img_data/equipos/64.png?size=120x&lossy=1';
  }

  // If team is Unionistas CF, override the logo explicitly
  if (teamNormal && (teamNormal.toLowerCase().includes('unionistas'))) {
    return 'https://cdn.resfu.com/img_data/equipos/54657.png?size=120x&lossy=1';
  }

  // If team is CD Mirandés, override the logo explicitly with 1699.png
  if (teamNormal && (teamNormal === 'CD Mirandés' || teamNormal === 'Mirandés' || teamNormal.toLowerCase().includes('mirandés') || teamNormal.toLowerCase().includes('mirandes'))) {
    return 'https://cdn.resfu.com/img_data/equipos/1699.png?size=120x&lossy=1';
  }

  // If team is Real Avilés or Real Avilés Industrial, always return the 2096 logo
  if (teamNormal && (teamNormal === 'Real Avilés' || teamNormal === 'Real Avilés Industrial' || teamNormal.toLowerCase().includes('real avilés') || teamNormal.toLowerCase().includes('real aviles'))) {
    return 'https://cdn.resfu.com/img_data/equipos/2096.png?size=120x&lossy=1';
  }

  // If team is Bilbao Athletic, override the logo explicitly
  if (teamNormal && (teamNormal === 'Bilbao Athletic' || teamNormal === 'Bilbao Ath.')) {
    return 'https://cdn.resfu.com/img_data/equipos/348.png?size=120x&lossy=1';
  }

  // If team is CP Cacereño, override the logo explicitly with 602.png
  if (teamNormal && (teamNormal === 'CP Cacereño' || teamNormal === 'Cacereño' || teamNormal.toLowerCase().includes('cacereño') || teamNormal.toLowerCase().includes('cacereno'))) {
    return 'https://cdn.resfu.com/img_data/equipos/602.png?size=120x&lossy=1';
  }

  // If team is Pontevedra CF, override the logo explicitly with 1997.png
  if (teamNormal && (teamNormal === 'Pontevedra CF' || teamNormal === 'Pontevedra' || teamNormal.toLowerCase().includes('pontevedra'))) {
    return 'https://cdn.resfu.com/img_data/equipos/1997.png?size=120x&lossy=1';
  }

  // If team is Sporting Atlético, override the logo explicitly with 2124.png
  if (teamNormal && (teamNormal.toLowerCase().includes('sporting atlético') || teamNormal.toLowerCase().includes('sporting atletico') || teamNormal.toLowerCase().includes('sporting b') || teamNormal.toLowerCase().includes('sporting de gijón b'))) {
    return 'https://cdn.resfu.com/img_data/equipos/2124.png?size=120x&lossy=1';
  }

  // If team is Rayo Majadahonda, override the logo explicitly
  if (teamNormal && (teamNormal.toLowerCase().includes('majadahonda') || teamNormal.toLowerCase().includes('rayo majadahonda'))) {
    return 'https://cdn.resfu.com/img_data/equipos/2078.png?size=120x&lossy=1';
  }

  // If team is Villarreal B, override the logo explicitly with 2716.png
  if (teamNormal && (teamNormal.toLowerCase().includes('villarreal b') || teamNormal.toLowerCase().includes('villarreal cf b') || teamNormal.toLowerCase().includes('villarreal "b"'))) {
    return 'https://cdn.resfu.com/img_data/equipos/2716.png?size=120x&lossy=1';
  }

  // If team is Juventud Torremolinos CF, override the logo explicitly
  if (teamNormal && (teamNormal.toLowerCase().includes('torremolinos') || teamNormal.toLowerCase().includes('juventud torremolinos'))) {
    return 'https://cdn.resfu.com/img_data/equipos/4770.png?size=120x&lossy=1';
  }

  // If team is CD Coria, override the logo explicitly
  if (teamNormal && (teamNormal.toLowerCase().includes('coria') || teamNormal === 'CD Coria')) {
    return 'https://cdn.resfu.com/img_data/equipos/677.png?size=120x&lossy=1';
  }

  // If team is Atlético Madrileño, override the logo explicitly with 323.png
  if (teamNormal && (teamNormal.toLowerCase().includes('madrileño') || teamNormal.toLowerCase().includes('madrileno') || teamNormal.toLowerCase().includes('atletico b') || teamNormal.toLowerCase().includes('atlético b') || teamNormal.toLowerCase().includes('atlético de madrid b') || teamNormal.toLowerCase().includes('atletico de madrid b') || teamNormal === 'Atlético Madrileño' || teamNormal === 'Atletico Madrileño')) {
    return 'https://cdn.resfu.com/img_data/equipos/323.png?size=120x&lossy=1';
  }

  // If team is CE Europa, override the logo explicitly
  if (teamNormal && (teamNormal.toLowerCase().includes('ce europa') || teamNormal.toLowerCase().includes('club esportiu europa') || teamNormal === 'CE Europa' || teamNormal === 'Europa')) {
    return 'https://cdn.resfu.com/img_data/equipos/8760.png?size=120x&lossy=1';
  }

  // If team is Algeciras CF, override the logo explicitly
  if (teamNormal && (teamNormal.toLowerCase().includes('algeciras') || teamNormal === 'Algeciras CF' || teamNormal === 'Algeciras')) {
    return 'https://cdn.resfu.com/img_data/equipos/166.png?size=120x&lossy=1';
  }

  // If team is RM Castilla, override the logo explicitly with 2170.png
  if (teamNormal && (teamNormal.toLowerCase().includes('castilla') || teamNormal === 'RM Castilla' || teamNormal === 'Real Madrid Castilla')) {
    return 'https://cdn.resfu.com/img_data/equipos/2170.png?size=120x&lossy=1';
  }

  // If team is CP Mijas Las Lagunas, override the logo explicitly with 8468.png
  if (teamNormal && (teamNormal.toLowerCase().includes('mijas') || teamNormal.toLowerCase().includes('lagunas') || teamNormal === 'CP Mijas Las Lagunas' || teamNormal === 'CP Mijas-Las Lagunas')) {
    return 'https://cdn.resfu.com/img_data/equipos/8468.png?size=120x&lossy=1';
  }

  // If team is Real Oviedo Vetusta, override the logo explicitly with 4646.png
  if (teamNormal && (teamNormal.toLowerCase().includes('vetusta') || teamNormal === 'Real Oviedo Vetusta' || teamNormal === 'Oviedo Vetusta' || teamNormal === 'Real Oviedo B')) {
    return 'https://cdn.resfu.com/img_data/equipos/4646.png?size=120x&lossy=1';
  }

  // If team is Eibar B, override the logo explicitly with 958.png
  if (teamNormal && (teamNormal.toLowerCase().includes('eibar') || teamNormal === 'Eibar B' || teamNormal === 'SD Eibar B')) {
    return 'https://cdn.resfu.com/img_data/equipos/958.png?size=120x&lossy=1';
  }

  // If team is Real Murcia CF, override the logo explicitly with 2113.png
  if (teamNormal && (teamNormal.toLowerCase().includes('murcia') || teamNormal === 'Real Murcia CF' || teamNormal === 'Real Murcia')) {
    return 'https://cdn.resfu.com/img_data/equipos/2113.png?size=120x&lossy=1';
  }

  // If team is CD Teruel, override the logo explicitly with 2485.png
  if (teamNormal && (teamNormal.toLowerCase().includes('teruel') || teamNormal === 'CD Teruel' || teamNormal === 'C.D. Teruel')) {
    return 'https://cdn.resfu.com/img_data/equipos/2485.png?size=120x&lossy=1';
  }

  // If team is Gimnàstic Tarragona, override the logo explicitly with 1228.png
  if (teamNormal && (teamNormal.toLowerCase().includes('gimnàstic') || teamNormal.toLowerCase().includes('gimnastic') || teamNormal.toLowerCase().includes('tarragona') || teamNormal.toLowerCase().includes('nàstic') || teamNormal.toLowerCase().includes('nastic'))) {
    return 'https://cdn.resfu.com/img_data/equipos/1228.png?size=120x&lossy=1';
  }

  if (player.escudoUrl && player.escudoUrl.trim().length > 0) {
    // If it is the old local athletic-club crest, override it for Bilbao
    if (player.escudoUrl.includes('athletic-club.svg') && teamNormal && (teamNormal.toLowerCase().includes('bilbao') || teamNormal.toLowerCase().includes('athletic'))) {
      return 'https://cdn.resfu.com/img_data/equipos/348.png?size=120x&lossy=1';
    }
    return player.escudoUrl.trim();
  }
  
  if (teamNormal && DEFAULT_TEAM_ESCUDOS[teamNormal]) {
    return DEFAULT_TEAM_ESCUDOS[teamNormal];
  }

  // Fallback to a clean inline SVG with initials or simple sport shield
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(teamNormal || 'FC')}&radius=10&backgroundColor=1e293b&fontSize=45`;
}

export function getCategoryEscudoUrl(categoria?: string): string {
  const cat = (categoria || '').toLowerCase().trim();
  
  if (cat.includes('segunda rfef') || cat.includes('2ª rfef') || cat.includes('2ª federacion') || cat.includes('segunda federacion') || cat.includes('segunda federación') || cat.includes('2ª federación') || cat.includes('segunda')) {
    return segundaLogoAsset || '/escudos/segunda-federacion.png';
  }
  if (cat.includes('primera rfef') || cat.includes('1ª rfef') || cat.includes('1ª federacion') || cat.includes('primera federacion') || cat.includes('primera federación') || cat.includes('1ª federación') || cat.includes('primera')) {
    return 'https://assets.football-logos.cc/logos/spain/1500x1500/primera-federacion--no-text.88bef19f.png';
  }
  if (cat.includes('segunda div') || cat.includes('hypermotion') || cat.includes('smartbank') || cat.includes('laliga2') || cat.includes('2ª división') || cat.includes('2ª division')) {
    return 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/LaLiga_Hypermotion_2023_logo.svg/500px-LaLiga_Hypermotion_2023_logo.svg.png';
  }
  if (cat.includes('tercera rfef') || cat.includes('3ª rfef') || cat.includes('3ª federacion') || cat.includes('tercera federacion') || cat.includes('tercera federación') || cat.includes('3ª federación')) {
    return 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Logo_Tercera_Federaci%C3%B3n.png/480px-Logo_Tercera_Federaci%C3%B3n.png';
  }
  if (cat.includes('primera div') || cat.includes('laliga ea') || cat.includes('1ª division') || cat.includes('1ª división')) {
    return 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/LaLiga_EA_Sports_2023_logo.svg/500px-LaLiga_EA_Sports_2023_logo.svg.png';
  }

  // Default to Primera RFEF
  return 'https://assets.football-logos.cc/logos/spain/1500x1500/primera-federacion--no-text.88bef19f.png';
}
