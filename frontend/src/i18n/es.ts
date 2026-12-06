import type { TranslationDictionary } from './en'

export const es: TranslationDictionary = {
    nav: {
        home: 'Inicio',
        battle: 'Batalla',
        deck: 'Mazo',
        packs: 'Sobres',
        ranking: 'Ranking',
        favorites: 'Favoritos',
        about: 'Acerca',
        signIn: 'Ingresar',
        signOut: 'Cerrar sesión',
        win: 'VIC',
        wins: 'VICS'
    },
    home: {
        eyebrow: 'El multiverso, indexado y armado',
        titleLine1Prefix: 'Encontrá cada',
        titleLine2Prefix: 'cada',
        subtitle:
            'Coleccioná variantes icónicas, activá sinergias de especie y origen, y combatí en dimensiones cambiantes por Portal Fluid.',
        searchPlaceholder: 'Buscar nombre o ID...',
        searchLabel: 'Buscar personaje por nombre o ID',
        inspect: 'Inspeccionar',
        searching: 'Buscando en el multiverso...',
        noResults: 'No se encontraron personajes para "{query}"',
        playBattle: 'Jugar Batalla',
        deck: 'Mazo',
        arenaBadge: '{hp} HP · {turns} Turnos',
        arenaTitle: 'Arena del Multiverso',
        arenaDesc:
            'Combatí en dimensiones rotativas. Hacé daño directo de HP usando sinergias de especie, vínculos de origen y rasgos tácticos.',
        arenaMeta: '{count} Rivales Predefinidos',
        arenaCta: 'Entrar a la Arena',
        deckBadge: '{deckCount}/{deckSize} Cartas · {maxCost} Energía Máx.',
        deckTitle: 'Arquitecto de Mazo',
        deckDesc:
            'Armá un escuadrón de {deckSize} cartas dentro de {maxCost} de Energía. Equilibrá poder Legendario con counters de bajo costo.',
        deckMeta: '{count} Cartas Desbloqueadas',
        deckCta: 'Armar Mazo',
        packsBadge: '{cost} PF · {size} Cartas',
        packsTitle: 'Sobres del Portal',
        packsDesc:
            'Abrí sobres interdimensionales de {size} cartas con 1 personaje destacado garantizado. Ganá Fluido de Portal en batalla.',
        packsMetaReady: '{count} Sobre Listo',
        packsMetaReadyPlural: '{count} Sobres Listos',
        packsCta: 'Abrir Sobres'
    },
    signin: {
        subtitleLogin: 'Ingresá a tu mazo',
        subtitleRegister: 'Creá tu cuenta del multiverso',
        tabLogin: 'Ingresar',
        tabRegister: 'Crear cuenta',
        displayName: 'Nombre visible',
        email: 'Correo electrónico',
        password: 'Contraseña',
        passwordPlaceholder: 'Mínimo 6 caracteres',
        connecting: 'Conectando...',
        submitLogin: 'Ingresar',
        submitRegister: 'Crear cuenta',
        or: 'o',
        google: 'Continuar con Google',
        guest: 'Continuar como Invitado',
        errEmailRequired: 'El correo es obligatorio',
        errEmailInvalid: 'Ingresá un correo válido',
        errMinChars: 'Mínimo {min} caracteres',
        errMaxChars: 'Máximo {max} caracteres'
    },
    leaderboard: {
        eyebrow: 'Salón de la Fama de la Ciudadela',
        title: 'Ranking del Multiverso',
        ruleRankedBy: 'Ordenado por',
        ruleRankedByVal: 'Victorias Totales',
        ruleTiebreaker: 'Desempate',
        ruleTiebreakerVal: 'Mejor Racha · Portal Fluid',
        loadingStandings: 'Cargando posiciones...',
        rankedPlayer: 'Jugador en Ranking',
        rankedPlayers: 'Jugadores en Ranking',
        refresh: 'Actualizar',
        refreshing: 'Actualizando...',
        tryAgain: 'Reintentar',
        empty: 'Todavía no hay jugadores en el ranking. ¡Jugá una batalla para reclamar el #1!',
        enterArena: 'Ir a la Arena',
        colPlayer: 'Jugador',
        colWins: 'Victorias',
        colRecord: 'V / D / E',
        colWinRate: '% Victoria',
        colBestStreak: 'Mejor Racha',
        colPortalFluid: 'Portal Fluid',
        colDuel: 'Duelo',
        challenge: 'Desafiar',
        starting: 'Iniciando...',
        you: 'VOS',
        medal1: '1° · CAMPEÓN',
        medal2: '2° · SUBCAMPEÓN',
        medal3: '3° · CONTENDIENTE'
    },
    deck: {
        loading: 'Cargando tu mazo...',
        unsavedBanner:
            'Cambios sin guardar — hacé click en Save Squad para confirmar tu mazo de batalla.',
        readyBanner:
            'Mazo listo — arrastrá cartas entre tu mazo y el banco, o soltá sobre otra para intercambiar.',
        filterPlaceholder: 'Filtrar colección por nombre, especie, rareza, rasgo...',
        autoOptimize: 'Auto-Optimizar',
        openPacks: 'Abrir Sobres',
        emptyAllInSquad:
            'Todas tus cartas desbloqueadas están en tu mazo activo. ¡Abrí Portal Packs para ampliar tu colección!',
        emptyNoMatch: 'Ninguna carta del banco coincide con ese filtro.',
        modalTitle: 'Cambios sin guardar',
        modalText:
            'Modificaste tu mazo activo sin guardar los cambios. ¿Qué querés hacer?',
        stay: 'Quedarme',
        discardAndLeave: 'Descartar y salir',
        saveAndLeave: 'Guardar y salir',
        saving: 'Guardando...',
        squadSize: 'Tamaño del Escuadrón',
        energyBudget: 'Presupuesto de Energía',
        activeSynergies: 'Sinergias Activas',
        emptySynergies: 'Sumá 2+ cartas de la misma especie u origen para activar sinergias',
        saveSquad: 'Guardar Escuadrón'
    },
    packs: {
        eyebrow: 'Dispensador de la Ciudadela',
        title: 'Sobres del Portal',
        opening: 'Abriendo Portal...',
        openPack: 'Abrir Sobre ({cost} PF)',
        earnPf: 'Ganar Portal Fluid en Batalla ({current}/{cost} PF)',
        ruleCost: 'Costo',
        ruleContains: 'Contiene',
        ruleContainsVal: '{size} Cartas (1 Destacada Garantizada)',
        ruleDuplicate: 'Bono Duplicado',
        ruleDuplicateVal: '+{refund} PF Reembolso',
        series: 'Serie 1',
        cards: '{size} Cartas',
        edition: 'Edición Multiverso',
        guaranteed: '1 Destacada Garantizada'
    },
    battle: {
        eyebrow: 'Arena de Batalla del Multiverso',
        title: 'Elegí tu Rival',
        startDuel: 'Iniciar Duelo',
        opening: 'Abriendo...',
        randomRival: 'Rival Aleatorio del Multiverso',
        ruleHealth: 'Vida',
        ruleMatch: 'Partida',
        ruleMatchVal: '{turns} Turnos Máx.',
        ruleDimensions: 'Dimensiones',
        ruleDimensionsVal: 'Rotan cada {turns} Turnos',
        hpRival: 'Rival {hp} HP',
        pfWin: '+{pf} PF Victoria',
        youActiveSquad: 'VOS (Escuadrón Activo)',
        rivalPrefix: 'RIVAL: {name}',
        turnOf: 'Turno {turn} / {max}',
        activeRule: 'Regla Activa:',
        nextDim: 'SIGUIENTE: {name} (en {turns} turno)',
        nextDimPlural: 'SIGUIENTE: {name} (en {turns} turnos)',
        yourPlay: 'Tu Jugada',
        rivalPlay: 'Jugada Rival',
        winner: 'Ganador',
        defeated: 'Derrotado',
        selectCardPlaceholder: 'Seleccioná una carta de tu escuadrón abajo para iniciar el Turno 1.',
        rivalChoosingPlaceholder: '{name} está eligiendo una carta...',
        portalArenaReady: 'Arena del Portal Lista',
        playStrongestCounter: 'Jugá tu mejor counter para hacer daño directo de HP.',
        turnClash: 'Choque Turno {turn} · {dim}',
        youLabel: 'Vos:',
        rivalLabel: 'Rival:',
        damageInflicted: '-{dmg} HP INFLIGIDO!',
        damageTaken: '-{dmg} HP RECIBIDO!',
        clashTied: 'EMPATE · 0 DAÑO',
        yourBattleSquad: 'Tu Escuadrón de Batalla ({status})',
        matchComplete: 'Partida Finalizada',
        selectCardTurn: 'Elegí una carta para el Turno {turn}',
        surrender: 'Rendirse',
        surrenderTitle: 'Abandonar esta partida (0 PF de recompensa)',
        playedTurn: 'Jugada T{turn}',
        koFinish: 'Victoria por KO',
        surrendered: 'Rendición',
        deckExhausted: 'Mazo Agotado · Turno 8',
        victory: 'VICTORIA',
        defeat: 'DERROTA',
        draw: 'EMPATE',
        finalHp: 'HP Final: Vos {playerHp} HP vs {rival} {rivalHp} HP',
        matchReward: 'Recompensa de Partida',
        streakBonus: '+{bonus} PF Bono de Racha',
        playAgain: 'Jugar de Nuevo',
        openPacks: 'Abrir Sobres',
        presets: {
            'smith-family': {
                name: 'Familia Smith',
                description: 'Escuadrón con sinergia de Humanos y Tierra (C-137).'
            },
            'citadel-of-ricks': {
                name: 'Ciudadela de Ricks',
                description: 'Ricks y Mortys de toda la Curva Finita Central.'
            },
            'galactic-aliens': {
                name: 'Aliens Galácticos',
                description: 'Sinergia de Enjambre Alien diseñada para dominar dimensiones fuera de la Tierra.'
            }
        }
    },
    favorites: {
        eyebrow: 'Bóveda del Multiverso',
        title: 'Personajes Favoritos',
        subtitle:
            'Tu colección curada de personajes favoritos, variantes icónicas y encuentros memorables del multiverso.',
        cardPinned: 'Carta Fijada',
        cardsPinned: 'Cartas Fijadas',
        favoriteOrigin: 'Origen Favorito',
        favoriteSpecies: 'Especie Favorita',
        topEpisode: 'Episodio Destacado',
        noneYet: 'Ninguno aún',
        loading: 'Cargando...',
        zeroEpisodes: '0 episodios',
        scanning: 'Escaneando multiverso...',
        searchPlaceholder: 'Buscar favoritos por nombre, origen o rasgo...',
        order: 'Orden',
        gender: 'Género',
        status: 'Estado',
        species: 'Especie:',
        rarity: 'Rareza:',
        all: 'Todos',
        emptyVault:
            'Tu Bóveda del Multiverso está vacía. Marcá personajes como favoritos desde cualquier ficha para fijarlos acá.',
        emptyFiltered: 'Ningún favorito coincide con los filtros actuales.',
        exploreCharacters: 'Explorar Personajes',
        resetFilters: 'Reiniciar Filtros'
    },
    detail: {
        loading: 'Cargando ficha del personaje...',
        eyebrow: 'Ficha de Combate del Personaje',
        rarityCard: 'Carta {rarity}',
        statusPrefix: 'Estado:',
        type: 'Tipo',
        lastKnownLocation: 'Última ubicación conocida',
        origin: 'Origen',
        unknown: 'Desconocido',
        combatProfile: 'Perfil de Combate',
        cardMeta: 'Carta #{num} · {ep} Ep',
        energyCost: 'Costo de Energía',
        basePower: 'Poder Base',
        trait: 'Rasgo',
        traitSuffix: 'Rasgo {name}:',
        manageInDeck: 'Gestionar en el Mazo',
        unlockInPacks: 'Desbloquear en Sobres',
        favorite: 'Favorito',
        favorited: 'En Favoritos',
        traitDesc: {
            steady: '+1 PWR constante en cada choque.',
            last_breath: 'Si cae derrotada, otorga +2 PWR a tu próxima carta jugada.',
            chaos: 'Suma entre +0 y +3 PWR aleatorio al revelarse (+2 extra en Planet Squanch).'
        }
    },
    about: {
        eyebrow: 'A través del multiverso',
        title: 'Acerca de este universo',
        subtitle:
            'Un juego de cartas táctico fullstack en TypeScript construido sobre la API de Rick & Morty, con arquitectura de dominio limpia e interfaz interactiva.',
        card1Index: '01 / EL PROYECTO',
        card1Title: '¿Qué es esto?',
        card1Desc:
            'Un juego de cartas táctico impulsado por los 826 personajes de la API de Rick & Morty — con estadísticas derivadas, rarezas, sinergias de especie, dimensiones rotativas y Sobres del Portal.',
        card1Cta: 'Visitar la API',
        card2Index: '02 / EL CREADOR',
        card2Title: '¿Quién lo construyó?',
        card2Desc:
            'Soy Nazareno Carlesso, desarrollador web full-stack enfocado en arquitectura limpia, APIs tipadas y el diseño de interfaces responsivas y memorables.',
        card2Cta: 'Visitar mi GitHub',
        card3Index: '03 / LA EVOLUCIÓN',
        card3Title: '¿Por qué construirlo?',
        card3Desc:
            'Comenzó como un explorador personal de personajes y evolucionó en un monorepo estricto en TypeScript con ingeniería fullstack, modelado de dominio de juego y ejecución dual estática/API.',
        card3Cta: 'Explorar el repo',
        engIndex: '04 / INGENIERÍA',
        engTitle: 'Arquitectura y Stack',
        modeApi: 'Modo API Fullstack',
        modeStatic: 'Modo Demo Estático',
        rulesIndex: '05 / REGLAS RÁPIDAS',
        rulesTitle: 'Cómo Jugar',
        rule1Title: 'Mazo ({deckSize} Cartas · {maxCost} Energía)',
        rule1Desc:
            'Armá un escuadrón de {deckSize} cartas dentro de {maxCost} de Energía. Combiná especies u orígenes para desbloquear sinergias pasivas de PWR.',
        rule2Title: 'Rasgos Tácticos',
        rule2Desc:
            'Cada carta tiene un rasgo determinista: Steady (+1 PWR), Last Breath (+2 PWR al siguiente turno si cae) o Chaos (+0..3 PWR aleatorio).',
        rule3Title: 'Arena ({hp} HP · {turns} Turnos)',
        rule3Desc:
            'Superá el poder de tu rival cada turno para hacer daño directo de HP. Las dimensiones activas rotan cada {dimTurns} turnos con modificadores especiales.',
        rule4Title: 'Fluido de Portal y Sobres',
        rule4Desc:
            'Ganá Fluido de Portal en batalla (con bonos de racha) y gastá {cost} PF para abrir sobres de {size} cartas (duplicados reembolsan +{refund} PF).',
        techRoles: {
            'TypeScript (Strict)':
                'Tipado estricto en todo el monorepo: dominio compartido, API Express y UI React.',
            'React 18':
                'Arquitectura de componentes con React Router v7, animaciones con Motion y CSS Modules.',
            'Redux Toolkit':
                'Estado de cliente predecible y thunks asíncronos para favoritos, progresión y batallas activas.',
            Express:
                'API REST por capas (rutas, controladores, servicios y repositorios) con mapeo centralizado de errores.',
            'Drizzle ORM':
                'Esquema SQL tipado y repositorios relacionales para favoritos, perfiles de jugadores y partidas.',
            'PostgreSQL 16':
                'Base de datos relacional que respalda la persistencia fullstack con push de esquema y migraciones.',
            Docker:
                'Configuración local en contenedores de PostgreSQL 16 con docker-compose para arrancar sin fricción.',
            'OpenAPI 3.1':
                'Contrato REST legible por máquina que documenta cada endpoint, esquema y error de dominio.',
            Vitest:
                'Suites de tests unitarios y de integración en reglas compartidas (+99% cobertura), backend y adaptadores del frontend.',
            'GitHub Actions':
                'Pipeline CI automatizado que ejecuta typecheck, lint, tests de integración con PostgreSQL y builds estáticos.'
        },
        highlight1Label: 'Núcleo de Dominio Compartido:',
        highlight1Detail:
            'Motor de reglas en TypeScript puro (`@rick-and-morty/shared`) reutilizado de forma idéntica en backend y frontend.',
        highlight2Label: 'Puertos y Adaptadores:',
        highlight2Detail:
            'Funciona como demo estática en Netlify/GitHub Pages, con Firebase o conectado a Express + Drizzle ORM + PostgreSQL 16.',
        highlight3Label: 'Calidad y CI:',
        highlight3Detail:
            'Chequeo estricto de tipos, suites de tests unitarios y de integración, especificación OpenAPI 3.1 y CI en GitHub Actions.'
    },
    notFound: {
        eyebrow: 'Coordenadas Desconocidas',
        title: 'Dimensión no encontrada',
        description:
            'No debías saltar acá. Volvé al portal de inicio antes de que la Ciudadela se dé cuenta.',
        returnHome: 'Volver al Inicio',
        enterArena: 'Entrar a la Arena'
    },
    errorBoundary: {
        eyebrow: 'Falla del Portal',
        title: 'Algo salió mal',
        description:
            'Esta dimensión falló al cargar. Recargá la página para re-estabilizar la conexión del portal.',
        reloadPage: 'Recargar Página',
        returnHome: 'Volver al Inicio'
    }
}
