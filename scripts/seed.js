/* eslint-disable */
require('dotenv').config();
const { Client } = require('pg');
const bcrypt = require('bcrypt');

const ADMIN_PASSWORD = 'root';
const DEFAULT_PASSWORD = '123456';
const PLAYERS_PER_TEAM = 11;

const categories = [
  {
    name: 'Sub-13 Masculino',
    maxPoints: 50,
    maxPeriod: 2,
    maxPlayersPerGame: 5,
    maxFaultsPerPlayer: 5,
    maxFaultsPerTeam: 5,
    maxInfractionPerPlayer: 2,
  },
  {
    name: 'Sub-15 Masculino',
    maxPoints: 60,
    maxPeriod: 2,
    maxPlayersPerGame: 5,
    maxFaultsPerPlayer: 5,
    maxFaultsPerTeam: 5,
    maxInfractionPerPlayer: 2,
  },
  {
    name: 'Adulto Masculino',
    maxPoints: 80,
    maxPeriod: 2,
    maxPlayersPerGame: 5,
    maxFaultsPerPlayer: 5,
    maxFaultsPerTeam: 5,
    maxInfractionPerPlayer: 2,
  },
];

const championship = {
  name: 'Copa Terceirão 2026',
  categoryName: 'Adulto Masculino',
  keyNumber: 4,
  gamePerKeys: 2,
  payedIntegration: false,
  started: false,
};

const adminUser = { name: 'Admin', login: 'admin', email: 'admin@copaterceirao.local', role: 'admin' };

const teams = [
  { name: 'Leões', slug: 'leoes', sex: 'M', city: 'Campinas' },
  { name: 'Falcões', slug: 'falcoes', sex: 'M', city: 'Valinhos' },
  { name: 'Tubarões', slug: 'tubaroes', sex: 'M', city: 'Sumaré' },
  { name: 'Panteras', slug: 'panteras', sex: 'M', city: 'Hortolândia' },
  { name: 'Águias', slug: 'aguias', sex: 'M', city: 'Araras' },
  { name: 'Lobos', slug: 'lobos', sex: 'M', city: 'Limeira' },
  { name: 'Touros', slug: 'touros', sex: 'M', city: 'Americana' },
  { name: 'Serpentes', slug: 'serpentes', sex: 'M', city: 'Piracicaba' },
  { name: 'Tigres', slug: 'tigres', sex: 'M', city: 'Rio Claro' },
  { name: 'Gaviões', slug: 'gavioes', sex: 'M', city: 'Leme' },
  { name: 'Dragões', slug: 'dragoes', sex: 'M', city: 'Indaiatuba' },
  { name: 'Búfalos', slug: 'bufalos', sex: 'M', city: 'Paulínia' },
  { name: 'Corujas', slug: 'corujas', sex: 'M', city: 'Vinhedo' },
  { name: 'Onças', slug: 'oncas', sex: 'M', city: 'Jundiaí' },
  { name: 'Javalis', slug: 'javalis', sex: 'M', city: 'Mogi Mirim' },
  { name: 'Escorpiões', slug: 'escorpioes', sex: 'M', city: 'Santa Bárbara d\'Oeste' },
];

const FIRST_NAMES = [
  'Lucas', 'Gabriel', 'Matheus', 'Rafael', 'Bruno', 'Felipe', 'Thiago',
  'Gustavo', 'Vinicius', 'Rodrigo', 'Diego', 'Andre', 'Caio', 'Pedro',
  'Joao', 'Marcelo', 'Leonardo', 'Eduardo', 'Fernando', 'Igor',
];
const LAST_NAMES = [
  'Silva', 'Souza', 'Oliveira', 'Santos', 'Pereira', 'Lima', 'Costa',
  'Almeida', 'Ferreira', 'Rodrigues', 'Gomes', 'Martins', 'Araujo',
  'Barbosa', 'Ribeiro', 'Carvalho', 'Nunes', 'Moraes', 'Cardoso', 'Teixeira',
];

function playerName(teamIndex, n) {
  const position = teamIndex * PLAYERS_PER_TEAM + n;
  const round = Math.floor(position / FIRST_NAMES.length);
  const firstName = FIRST_NAMES[position % FIRST_NAMES.length];
  const lastName = LAST_NAMES[(position * 7 + round) % LAST_NAMES.length];
  return `${firstName} ${lastName}`;
}

async function upsertCategory(client, category) {
  const existing = await client.query(
    'SELECT id FROM category_game WHERE name = $1 LIMIT 1',
    [category.name],
  );
  if (existing.rows.length > 0) {
    console.log(`  category "${category.name}" já existe (id ${existing.rows[0].id})`);
    return existing.rows[0].id;
  }

  const inserted = await client.query(
    `INSERT INTO category_game
       ("name", "maxPoints", "maxPeriod", "maxPlayersPerGame",
        "maxFaultsPerPlayer", "maxFaultsPerTeam", "maxInfractionPerPlayer")
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id`,
    [
      category.name,
      category.maxPoints,
      category.maxPeriod,
      category.maxPlayersPerGame,
      category.maxFaultsPerPlayer,
      category.maxFaultsPerTeam,
      category.maxInfractionPerPlayer,
    ],
  );
  console.log(`  category "${category.name}" criada (id ${inserted.rows[0].id})`);
  return inserted.rows[0].id;
}

async function upsertChampionship(client, championship, categoryId) {
  const existing = await client.query(
    'SELECT id FROM championship WHERE name = $1 LIMIT 1',
    [championship.name],
  );
  if (existing.rows.length > 0) {
    console.log(`  championship "${championship.name}" já existe (id ${existing.rows[0].id})`);
    return existing.rows[0].id;
  }

  const inserted = await client.query(
    `INSERT INTO championship
       ("name", "categoryId", "keyNumber", "gamePerKeys", "payedIntegration", "started")
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id`,
    [
      championship.name,
      categoryId,
      championship.keyNumber,
      championship.gamePerKeys,
      championship.payedIntegration,
      championship.started,
    ],
  );
  console.log(`  championship "${championship.name}" criada (id ${inserted.rows[0].id})`);
  return inserted.rows[0].id;
}

async function upsertUser(client, user, passwordHash) {
  const existing = await client.query(
    'SELECT id FROM "user" WHERE login = $1 LIMIT 1',
    [user.login],
  );
  if (existing.rows.length > 0) {
    return { id: existing.rows[0].id, created: false };
  }

  const inserted = await client.query(
    `INSERT INTO "user" ("name", "login", "email", "password", "role")
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [user.name, user.login, user.email, passwordHash, user.role],
  );
  return { id: inserted.rows[0].id, created: true };
}

async function upsertTeam(client, team, creatorId, championshipId, categoryId) {
  const existing = await client.query(
    'SELECT id FROM team WHERE name = $1 LIMIT 1',
    [team.name],
  );
  let teamId;
  if (existing.rows.length > 0) {
    teamId = existing.rows[0].id;
    console.log(`  team "${team.name}" já existe (id ${teamId})`);
  } else {
    const inserted = await client.query(
      `INSERT INTO team ("name", "sex", "city", "creatorId", "categoryId")
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [team.name, team.sex, team.city, creatorId, categoryId],
    );
    teamId = inserted.rows[0].id;
    console.log(`  team "${team.name}" criado (id ${teamId})`);
  }

  await client.query(
    `INSERT INTO team_championships_championship ("teamId", "championshipId")
     VALUES ($1, $2) ON CONFLICT DO NOTHING`,
    [teamId, championshipId],
  );
  return teamId;
}

async function upsertCoach(client, team, teamId, passwordHash) {
  const login = `coach_${team.slug}`;
  const { id: userId, created } = await upsertUser(
    client,
    { name: `Técnico ${team.name}`, login, email: `${login}@copaterceirao.local`, role: 'coach' },
    passwordHash,
  );
  await client.query(
    `INSERT INTO coachs ("teamId", "userId") VALUES ($1, $2) ON CONFLICT DO NOTHING`,
    [teamId, userId],
  );
  console.log(`    coach "${login}" ${created ? 'criado' : 'já existe'}`);
}

async function upsertPlayer(client, team, teamIndex, teamId, n, passwordHash) {
  const login = `player_${team.slug}_${n + 1}`;
  const name = playerName(teamIndex, n);
  const { id: userId, created } = await upsertUser(
    client,
    { name, login, email: `${login}@copaterceirao.local`, role: 'player' },
    passwordHash,
  );

  let playerId;
  const existing = await client.query('SELECT id FROM player WHERE "userId" = $1 LIMIT 1', [userId]);
  if (existing.rows.length > 0) {
    playerId = existing.rows[0].id;
  } else {
    const inserted = await client.query(
      'INSERT INTO player ("name", "userId") VALUES ($1, $2) RETURNING id',
      [name, userId],
    );
    playerId = inserted.rows[0].id;
  }

  await client.query('UPDATE "user" SET "playerId" = $1 WHERE id = $2', [playerId, userId]);
  await client.query(
    `INSERT INTO team_players_player ("teamId", "playerId") VALUES ($1, $2)
     ON CONFLICT DO NOTHING`,
    [teamId, playerId],
  );
  return created;
}

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL não definida no ambiente/.env');
  }

  const adminHash = await bcrypt.hash(ADMIN_PASSWORD, await bcrypt.genSalt());
  const defaultHash = await bcrypt.hash(DEFAULT_PASSWORD, await bcrypt.genSalt());

  const client = new Client({ connectionString });
  await client.connect();
  console.log('Conectado ao banco.');

  try {
    await client.query('BEGIN');

    console.log('Cadastrando categories...');
    const categoryIdByName = {};
    for (const category of categories) {
      categoryIdByName[category.name] = await upsertCategory(client, category);
    }

    console.log('Cadastrando championship...');
    const categoryId = categoryIdByName[championship.categoryName];
    if (!categoryId) {
      throw new Error(
        `Category "${championship.categoryName}" não encontrada para o championship "${championship.name}"`,
      );
    }
    const championshipId = await upsertChampionship(client, championship, categoryId);

    console.log('Cadastrando admin...');
    const admin = await upsertUser(client, adminUser, adminHash);
    console.log(`  user "${adminUser.login}" ${admin.created ? 'criado' : 'já existe'} (id ${admin.id})`);

    console.log('Cadastrando teams, coachs e players...');
    let playersCreated = 0;
    for (const [teamIndex, team] of teams.entries()) {
      const teamId = await upsertTeam(client, team, admin.id, championshipId, categoryId);
      await upsertCoach(client, team, teamId, defaultHash);

      let created = 0;
      for (let n = 0; n < PLAYERS_PER_TEAM; n++) {
        if (await upsertPlayer(client, team, teamIndex, teamId, n, defaultHash)) created++;
      }
      playersCreated += created;
      console.log(`    ${PLAYERS_PER_TEAM} players (player_${team.slug}_1..${PLAYERS_PER_TEAM}), ${created} novos`);
    }

    await client.query('COMMIT');
    console.log(`Seed finalizada com sucesso. ${playersCreated} jogador(es) novo(s).`);
    console.log(`Senhas: admin = ${ADMIN_PASSWORD}, coachs e players = ${DEFAULT_PASSWORD}`);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error('Erro ao rodar a seed:', err.message);
  process.exit(1);
});
