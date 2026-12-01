// Lógica compartilhada: Dupla Eliminação (9 equipes) + Participantes (4º e 5º Ano) + Utilitários
window.Bracket9 = (function () {
  const SEEDS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

  const DEFAULT_SCHOOLS = [
    'D. Bosco',
    'Elias',
    'Juarez',
    'Mª Eduarda',
    'Otalécio',
    'Paniago',
    'Salviano',
    'Sto Antônio',
    'Tonico Corredeira'
  ];

  const CATEGORIES = {
    '4ano': { id: '4ano', label: '4º Ano', speechLabel: 'quarto ano' },
    '5ano': { id: '5ano', label: '5º Ano', speechLabel: 'quinto ano' }
  };

  // Representantes e professores por escola (Chaves A até I)
  const DEFAULT_PARTICIPANTS = {
    '4ano': {
      A: {
        fullSchool: 'Escola Municipal Dom Bosco',
        student: 'Jhon Lucca Rodrigues Santana',
        callName: 'Jhon Lucca',
        studentGender: 'M',
        turma: '4º B',
        teacher: 'Érika Marques',
        teacherGender: 'F'
      },
      B: {
        fullSchool: 'Escola Municipal Elias Carrijo',
        student: 'João Pedro Carrijo Ferreira',
        callName: 'João Pedro',
        studentGender: 'M',
        turma: '4º C',
        teacher: 'Romilda',
        teacherGender: 'F'
      },
      C: {
        fullSchool: 'Escola Municipal Professor Juarez Távora de Carvalho',
        student: 'Samuel Jordão dos Santos',
        callName: 'Samuel Jordão',
        studentGender: 'M',
        turma: '4º C',
        teacher: 'Edna Paula',
        teacherGender: 'F'
      },
      D: {
        fullSchool: 'Escola Municipal Maria Eduarda Condinho Filgueiras',
        student: 'Luiz Miguel Oliveira Moraes',
        callName: 'Luiz Miguel',
        studentGender: 'M',
        turma: '4º C',
        teacher: 'Daiana',
        teacherGender: 'F'
      },
      E: {
        fullSchool: 'Escola Municipal Otalécio Alves Irineu',
        student: 'Luisa Sousa Santos',
        callName: 'Luisa',
        studentGender: 'F',
        turma: '4º B',
        teacher: 'Adriana',
        teacherGender: 'F'
      },
      F: {
        fullSchool: 'Escola Municipal Maria Aparecida de Almeida Paniago',
        student: 'Nicolas Oliveira Primo',
        callName: 'Nicolas',
        studentGender: 'M',
        turma: '4º F',
        teacher: 'Nilma Dayse',
        teacherGender: 'F'
      },
      G: {
        fullSchool: 'Escola Municipal Professor Salviano Neves Amorim',
        student: 'Laís Lima Alves',
        callName: 'Laís',
        studentGender: 'F',
        turma: '4º B',
        teacher: 'Géssika',
        teacherGender: 'F'
      },
      H: {
        fullSchool: 'Escola Municipal Santo Antônio',
        student: 'Yasmin Ribeiro de Jesus Assis',
        callName: 'Yasmin',
        studentGender: 'F',
        turma: '4º B',
        teacher: 'Íris',
        teacherGender: 'F'
      },
      I: {
        fullSchool: 'Escola Municipal Tonico Corredeira',
        student: 'João Guilherme Rodrigues de Paula',
        callName: 'João Guilherme',
        studentGender: 'M',
        turma: '4º B',
        teacher: 'Maria Aparecida',
        teacherGender: 'F'
      }
    },
    '5ano': {
      A: {
        fullSchool: 'Escola Municipal Dom Bosco',
        student: 'Maria Eduarda dos Santos Oliveira',
        callName: 'Maria Eduarda',
        studentGender: 'F',
        turma: '5º A',
        teacher: 'Marjorie',
        teacherGender: 'F'
      },
      B: {
        fullSchool: 'Escola Municipal Elias Carrijo',
        student: 'Admilson Wberguison Peixoto do Nascimento',
        callName: 'Admilson',
        studentGender: 'M',
        turma: '5º C',
        teacher: 'Valdimar',
        teacherGender: 'M'
      },
      C: {
        fullSchool: 'Escola Municipal Professor Juarez Távora de Carvalho',
        student: 'Fábio Breno Barbosa Almeida',
        callName: 'Fábio Breno',
        studentGender: 'M',
        turma: '5º A',
        teacher: 'Luana',
        teacherGender: 'F'
      },
      D: {
        fullSchool: 'Escola Municipal Maria Eduarda Condinho Filgueiras',
        student: 'Pedro Wilhian Silva Souza',
        callName: 'Pedro Wilhian',
        studentGender: 'M',
        turma: '5º F',
        teacher: 'Clebey',
        teacherGender: 'M'
      },
      E: {
        fullSchool: 'Escola Municipal Otalécio Alves Irineu',
        student: 'Manoela Sousa Paiva',
        callName: 'Manoela',
        studentGender: 'F',
        turma: '5º E',
        teacher: 'Sidelmar',
        teacherGender: 'M'
      },
      F: {
        fullSchool: 'Escola Municipal Maria Aparecida de Almeida Paniago',
        student: 'João Guilherme Lopes Oliveira',
        callName: 'João Guilherme',
        studentGender: 'M',
        turma: '5º F',
        teacher: 'Adilton Nazário',
        teacherGender: 'M'
      },
      G: {
        fullSchool: 'Escola Municipal Professor Salviano Neves Amorim',
        student: 'Davi Miguel Souza',
        callName: 'Davi Miguel',
        studentGender: 'M',
        turma: '5º D',
        teacher: 'Rodrigo',
        teacherGender: 'M'
      },
      H: {
        fullSchool: 'Escola Municipal Santo Antônio',
        student: 'João Pedro Lima da Silva',
        callName: 'João Pedro',
        studentGender: 'M',
        turma: '5º A',
        teacher: 'Frederico',
        teacherGender: 'M'
      },
      I: {
        fullSchool: 'Escola Municipal Tonico Corredeira',
        student: 'Anny Sophie Barros Assis',
        callName: 'Anny Sophie',
        studentGender: 'F',
        turma: '5º B',
        teacher: 'Pricila',
        teacherGender: 'F'
      }
    }
  };

  // Mapa exato para 9 equipes (Chave dos Vencedores e Repescagem)
  const MAP = {
    winners: [
      [
        { id: 1, label: 'Jogo 1', s: [{ seed: 'B' }, { seed: 'G' }] }
      ],
      [
        { id: 5, label: 'Jogo 5', s: [{ seed: 'D' }, { win: 1 }] },
        { id: 2, label: 'Jogo 2', s: [{ seed: 'H' }, { seed: 'C' }] },
        { id: 3, label: 'Jogo 3', s: [{ seed: 'A' }, { seed: 'E' }] },
        { id: 4, label: 'Jogo 4', s: [{ seed: 'F' }, { seed: 'I' }] }
      ],
      [
        { id: 10, label: 'Jogo 10', s: [{ win: 5 }, { win: 2 }] },
        { id: 9, label: 'Jogo 9', s: [{ win: 3 }, { win: 4 }] }
      ],
      [
        { id: 14, label: 'Semifinal', s: [{ win: 10 }, { win: 9 }] }
      ],
      [
        { id: 16, label: 'Final', s: [{ win: 14 }, { win: 15 }] }
      ]
    ],
    losers: [
      [
        { id: 6, label: 'Jogo 6', s: [{ lose: 4 }, { lose: 1 }] }
      ],
      [
        { id: 8, label: 'Jogo 8', s: [{ lose: 3 }, { win: 6 }] },
        { id: 7, label: 'Jogo 7', s: [{ lose: 2 }, { lose: 5 }] }
      ],
      [
        { id: 12, label: 'Jogo 12', s: [{ lose: 10 }, { win: 8 }] },
        { id: 11, label: 'Jogo 11', s: [{ lose: 9 }, { win: 7 }] }
      ],
      [
        { id: 13, label: 'Jogo 13', s: [{ win: 12 }, { win: 11 }] }
      ],
      [
        { id: 15, label: 'Final Repesc.', s: [{ lose: 14 }, { win: 13 }] }
      ]
    ]
  };

  function defaultTeams() {
    const t = {};
    SEEDS.forEach((s, i) => {
      t[s] = DEFAULT_SCHOOLS[i] || `Equipe ${i + 1}`;
    });
    return t;
  }

  function defaultParticipants(category) {
    const cat = category === '5ano' ? '5ano' : '4ano';
    const src = DEFAULT_PARTICIPANTS[cat];
    const out = {};
    SEEDS.forEach(s => {
      out[s] = { ...(src[s] || {}) };
    });
    return out;
  }

  function storageKeyFor(category) {
    const cat = category === '5ano' ? '5ano' : '4ano';
    return `campeonato_quiz_9eq_state_${cat}_v3`;
  }

  function formatSchoolForSpeech(name) {
    if (!name) return '';
    return String(name)
      .replace(/\bD\.\s*Bosco\b/gi, 'Dom Bosco')
      .replace(/\bMª\.?\s*Eduarda\b/gi, 'Maria Eduarda')
      .replace(/\bSto\.?\s*Antônio\b/gi, 'Santo Antônio')
      .trim();
  }

  function formatTeacherLabel(part) {
    if (!part || !part.teacher) return '';
    const prefix = part.teacherGender === 'M' ? 'Prof.' : 'Prof.ª';
    return `${prefix} ${part.teacher}`;
  }

  function buildStudentSpeechPhrase(schoolName, part) {
    const spokenSchool = formatSchoolForSpeech(schoolName);
    if (!part || !part.student) {
      return `a escola ${spokenSchool}`;
    }
    const art = part.studentGender === 'F' ? 'a' : 'o';
    const role = part.studentGender === 'F' ? 'aluna' : 'aluno';
    const name = (part.callName && part.callName.trim()) ? part.callName.trim() : part.student.trim();
    const profPart = part.teacher
      ? `, ${role} ${part.teacherGender === 'M' ? 'do professor' : 'da professora'} ${part.teacher}`
      : '';
    const schoolPart = spokenSchool ? `, da escola ${spokenSchool}` : '';
    return `${art} ${name}${profPart}${schoolPart}`;
  }

  function buildMatchCallSpeech(matchLabel, category, teamA, partA, teamB, partB, isOpening = false) {
    const catInfo = CATEGORIES[category === '5ano' ? '5ano' : '4ano'];
    const spokenMatch = String(matchLabel || '').replace(/Repesc\./gi, 'da Repescagem');
    const phraseA = buildStudentSpeechPhrase(teamA, partA);
    const phraseB = buildStudentSpeechPhrase(teamB, partB);
    if (isOpening) {
      return `Olá, pessoal! Sejam muito bem-vindos! Vamos começar agora o nosso Desafio da Tabuada do ${catInfo.speechLabel}, de Mineiros! No primeiro confronto, ${spokenMatch}, quem vem para a disputa é ${phraseA}, contra ${phraseB}! Venham para as mesas, crianças! Boa sorte!`;
    }
    return `Atenção! Próxima disputa do ${catInfo.speechLabel}, ${spokenMatch}! Agora quem vem para a disputa é ${phraseA}, contra ${phraseB}! Venham para as mesas, crianças! Boa sorte!`;
  }

  function escapeHTML(str) {
    if (!str && str !== 0) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function allMatches() {
    return [...MAP.winners.flat(), ...MAP.losers.flat()];
  }

  function matchById(id) {
    const numId = Number(id);
    return allMatches().find(m => m.id === numId) || null;
  }

  function resolveSlot(slot, teams, results) {
    if (slot.seed !== undefined) {
      const name = (teams && teams[slot.seed]) || `Chave ${slot.seed}`;
      return { name, decided: true, feedLabel: null, seed: slot.seed };
    }
    if (slot.win !== undefined) {
      const r = results ? results[slot.win] : undefined;
      if (r !== undefined && r !== null) {
        const m = matchById(slot.win);
        if (m) return resolveSlot(m.s[r], teams, results);
      }
      return { name: null, decided: false, feedLabel: 'Venc. Jogo ' + slot.win };
    }
    if (slot.lose !== undefined) {
      const r = results ? results[slot.lose] : undefined;
      if (r !== undefined && r !== null) {
        const m = matchById(slot.lose);
        if (m) return resolveSlot(m.s[1 - r], teams, results);
      }
      return { name: null, decided: false, feedLabel: 'Perd. Jogo ' + slot.lose };
    }
    return { name: null, decided: false, feedLabel: '?' };
  }

  function getDependentMatchIds(matchId) {
    const deps = new Set();
    const queue = [Number(matchId)];
    const matches = allMatches();

    while (queue.length > 0) {
      const curr = queue.shift();
      matches.forEach(m => {
        const usesCurr = m.s.some(slot => slot.win === curr || slot.lose === curr);
        if (usesCurr && !deps.has(m.id)) {
          deps.add(m.id);
          queue.push(m.id);
        }
      });
    }
    return Array.from(deps);
  }

  function isFinished(results) {
    return results && results[16] !== undefined && results[16] !== null;
  }

  function calculateStandings(teams, results) {
    if (!isFinished(results)) return [];

    const getWinner = (matchId) => {
      const wIdx = results[matchId];
      if (wIdx === undefined || wIdx === null) return null;
      const m = matchById(matchId);
      const a = resolveSlot(m.s[0], teams, results);
      const b = resolveSlot(m.s[1], teams, results);
      return wIdx === 0 ? a.name : b.name;
    };

    const getLoser = (matchId) => {
      const wIdx = results[matchId];
      if (wIdx === undefined || wIdx === null) return null;
      const m = matchById(matchId);
      const a = resolveSlot(m.s[0], teams, results);
      const b = resolveSlot(m.s[1], teams, results);
      return wIdx === 0 ? b.name : a.name;
    };

    const standings = [];
    const champion = getWinner(16);
    const runnerUp = getLoser(16);
    if (champion) standings.push({ pos: '1º Lugar', posNum: 1, name: champion });
    if (runnerUp) standings.push({ pos: '2º Lugar', posNum: 2, name: runnerUp });

    const losersCols = MAP.losers;
    const numCols = losersCols.length;
    const faixas = [
      { offset: 1, base: 3 },
      { offset: 2, base: 4 },
      { offset: 3, base: 5 },
      { offset: 4, base: 7 },
      { offset: 5, base: 9 }
    ];

    faixas.forEach(f => {
      if (numCols < f.offset) return;
      const col = losersCols[numCols - f.offset];
      const losers = [];
      col.forEach(m => {
        const name = getLoser(m.id);
        if (name) losers.push(name);
      });
      if (losers.length === 0) return;
      if (losers.length === 1) {
        standings.push({ pos: `${f.base}º Lugar`, posNum: f.base, name: losers[0] });
      } else {
        const label = `${f.base}º - ${f.base + losers.length - 1}º Lugar`;
        losers.forEach((name, i) => standings.push({ pos: label, posNum: f.base + i, name }));
      }
    });

    return standings;
  }

  function formatForSpeech(text) {
    if (!text) return '';
    return String(text)
      .replace(/(\d+)\s*[xX×\*]\s*(\d+)/g, '$1 vezes $2')
      .replace(/(\d+)\s*[÷\/]\s*(\d+)/g, '$1 dividido por $2')
      .replace(/(\d+)\s*\+\s*(\d+)/g, '$1 mais $2')
      .replace(/(\d+)\s*[-–−]\s*(\d+)/g, '$1 menos $2')
      .replace(/=/g, ' igual a ')
      .replace(/²/g, ' ao quadrado')
      .replace(/³/g, ' ao cubo')
      .replace(/\s+/g, ' ')
      .trim();
  }

  return {
    CHANNEL_NAME: 'campeonato_quiz_9eq_v1',
    STORAGE_KEY: 'campeonato_quiz_9eq_state_v2',
    ACTIVE_CATEGORY_KEY: 'campeonato_quiz_9eq_active_cat_v1',
    SEEDS,
    CATEGORIES,
    MAP,
    defaultTeams,
    defaultParticipants,
    storageKeyFor,
    formatSchoolForSpeech,
    formatTeacherLabel,
    buildStudentSpeechPhrase,
    buildMatchCallSpeech,
    escapeHTML,
    allMatches,
    matchById,
    resolveSlot,
    getDependentMatchIds,
    isFinished,
    calculateStandings,
    formatForSpeech
  };
})();
