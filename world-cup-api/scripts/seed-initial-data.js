#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const scriptDir = __dirname;
const apiDir = path.resolve(scriptDir, '..');

function readEnvValue(envFilePath) {
  if (!fs.existsSync(envFilePath)) {
    return undefined;
  }

  const content = fs.readFileSync(envFilePath, 'utf8');
  const match = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .find((line) => line.startsWith('DB_DATABASE='));

  if (!match) {
    return undefined;
  }

  const value = match.split('=')[1].trim();
  return value.replace(/^['"]|['"]$/g, '');
}

function resolveDbFile() {
  const envFile = process.env.ENV_FILE || path.join(apiDir, '.env');
  const dbFromEnv = process.env.DB_DATABASE || readEnvValue(envFile);

  if (process.argv.length > 2) {
    return path.resolve(process.argv[2]);
  }

  return path.resolve(dbFromEnv || path.join(apiDir, 'database', 'world_cup_api.db'));
}

function fileExists(filePath) {
  try {
    return fs.existsSync(filePath);
  } catch {
    return false;
  }
}

function runSql(db, sql) {
  return new Promise((resolve, reject) => {
    db.exec(sql, (error) => {
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });
}

function queryAll(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (error, rows) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(rows);
    });
  });
}

async function tableExists(db, tableName) {
  const rows = await queryAll(
    db,
    "SELECT name FROM sqlite_master WHERE type='table' AND name=?",
    [tableName],
  );
  return rows.length > 0;
}

async function ensureColumn(db, tableName, columnName, definition) {
  if (!(await tableExists(db, tableName))) {
    return;
  }

  const columns = await queryAll(db, `PRAGMA table_info(${tableName})`);
  if (columns.some((column) => column.name === columnName)) {
    return;
  }

  await runSql(db, `ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`);
}

async function main() {
  const dbFile = resolveDbFile();
  const schemaSqlFile = process.env.SCHEMA_SQL_FILE || path.join(scriptDir, 'init-schema.sql');
  const dataSqlFile = process.env.DATA_SQL_FILE || process.env.SETUP_SQL_FILE || path.join(scriptDir, 'seed-initial-data.sql');
  const rivalsSqlFile = process.env.RIVALS_SQL_FILE || process.env.RELATED_SQL_FILE || path.join(scriptDir, 'seed-team-rivals.sql');
  const playersSqlFile = process.env.PLAYERS_SQL_FILE || path.join(scriptDir, 'seed-initial-team-players.sql');
  const coachesSqlFile = process.env.COACHES_SQL_FILE || path.join(scriptDir, 'seed-initial-coaches.sql');

  const requiredFiles = [schemaSqlFile, dataSqlFile, rivalsSqlFile, playersSqlFile, coachesSqlFile];
  for (const filePath of requiredFiles) {
    if (!fileExists(filePath)) {
      console.error(`Missing SQL file: ${filePath}`);
      process.exit(1);
    }
  }

  fs.mkdirSync(path.dirname(dbFile), { recursive: true });
  if (!fileExists(dbFile)) {
    fs.writeFileSync(dbFile, '');
  }

  const db = new sqlite3.Database(dbFile);

  try {
    await runSql(db, 'PRAGMA foreign_keys = ON;');

    await ensureColumn(db, 'teams', 'strategy', "varchar(32) NOT NULL DEFAULT 'ATTACK'");
    await ensureColumn(db, 'teams', 'footballAssociation', "varchar(16) NOT NULL DEFAULT 'UNASSIGNED'");
    await ensureColumn(db, 'teams', 'formation', "varchar(16) NOT NULL DEFAULT '4-3-3'");

    await ensureColumn(db, 'coaches', 'age', 'integer NOT NULL DEFAULT 50');
    await ensureColumn(db, 'coaches', 'nationality', "varchar(80) NOT NULL DEFAULT 'Unknown'");
    await ensureColumn(db, 'coaches', 'profile', "varchar(32) NOT NULL DEFAULT 'BALANCED'");
    await ensureColumn(db, 'coaches', 'riskAppetite', 'integer NOT NULL DEFAULT 50');
    await ensureColumn(db, 'coaches', 'gameManagement', 'integer NOT NULL DEFAULT 50');
    await ensureColumn(db, 'coaches', 'adaptability', 'integer NOT NULL DEFAULT 50');
    await ensureColumn(db, 'coaches', 'pressingBias', 'integer NOT NULL DEFAULT 50');
    await ensureColumn(db, 'coaches', 'possessionBias', 'integer NOT NULL DEFAULT 50');
    await ensureColumn(db, 'coaches', 'defenseBias', 'integer NOT NULL DEFAULT 50');
    await ensureColumn(db, 'coaches', 'maxStrategyChanges', 'integer NOT NULL DEFAULT 3');

    await ensureColumn(db, 'matches', 'maxSubstitutions', 'integer NOT NULL DEFAULT 5');
    await ensureColumn(db, 'matches', 'teamSubstitutionsUsed', 'integer NOT NULL DEFAULT 0');
    await ensureColumn(db, 'matches', 'opponentSubstitutionsUsed', 'integer NOT NULL DEFAULT 0');
    await ensureColumn(db, 'matches', 'opponentStrategyChangesUsed', 'integer NOT NULL DEFAULT 0');
    await ensureColumn(db, 'matches', 'formation', 'varchar(16)');
    await ensureColumn(db, 'matches', 'opponentStrategy', 'varchar(32)');
    await ensureColumn(db, 'matches', 'opponentFormation', 'varchar(16)');
    await ensureColumn(db, 'matches', 'teamMoraleBoostTurns', 'integer NOT NULL DEFAULT 0');
    await ensureColumn(db, 'matches', 'teamMoralePenaltyTurns', 'integer NOT NULL DEFAULT 0');
    await ensureColumn(db, 'matches', 'opponentMoraleBoostTurns', 'integer NOT NULL DEFAULT 0');
    await ensureColumn(db, 'matches', 'opponentMoralePenaltyTurns', 'integer NOT NULL DEFAULT 0');

    await ensureColumn(db, 'world_cup_matches', 'homePenaltyGoals', 'integer');
    await ensureColumn(db, 'world_cup_matches', 'awayPenaltyGoals', 'integer');
    await ensureColumn(db, 'world_cup_matches', 'playerOfMatchTeamId', 'varchar(16)');
    await ensureColumn(db, 'world_cup_matches', 'playerOfMatchTeamName', 'varchar(120)');
    await ensureColumn(db, 'world_cup_matches', 'playerOfMatchName', 'varchar(120)');
    await ensureColumn(db, 'world_cup_matches', 'homeTotalYellowCards', 'integer NOT NULL DEFAULT 0');
    await ensureColumn(db, 'world_cup_matches', 'homeTotalRedCards', 'integer NOT NULL DEFAULT 0');
    await ensureColumn(db, 'world_cup_matches', 'awayTotalYellowCards', 'integer NOT NULL DEFAULT 0');
    await ensureColumn(db, 'world_cup_matches', 'awayTotalRedCards', 'integer NOT NULL DEFAULT 0');
    await ensureColumn(db, 'world_cup_matches', 'homeGoalsDetailsJson', "text NOT NULL DEFAULT ('[]')");
    await ensureColumn(db, 'world_cup_matches', 'awayGoalsDetailsJson', "text NOT NULL DEFAULT ('[]')");
    await ensureColumn(db, 'world_cup_matches', 'homeCardsDetailsJson', "text NOT NULL DEFAULT ('[]')");
    await ensureColumn(db, 'world_cup_matches', 'awayCardsDetailsJson', "text NOT NULL DEFAULT ('[]')");
    await ensureColumn(db, 'world_cup_matches', 'homeInjuriesDetailsJson', "text NOT NULL DEFAULT ('[]')");
    await ensureColumn(db, 'world_cup_matches', 'awayInjuriesDetailsJson', "text NOT NULL DEFAULT ('[]')");
    await ensureColumn(db, 'world_cup_matches', 'homeSubstitutionsDetailsJson', "text NOT NULL DEFAULT ('[]')");
    await ensureColumn(db, 'world_cup_matches', 'awaySubstitutionsDetailsJson', "text NOT NULL DEFAULT ('[]')");

    await ensureColumn(db, 'team_players', 'shirtNumber', 'integer NOT NULL DEFAULT 0');
    await ensureColumn(db, 'team_players', 'age', 'integer NOT NULL DEFAULT 18');
    await ensureColumn(db, 'team_players', 'skill', 'integer NOT NULL DEFAULT 70');
    await ensureColumn(db, 'team_players', 'attack', 'integer NOT NULL DEFAULT 70');
    await ensureColumn(db, 'team_players', 'defense', 'integer NOT NULL DEFAULT 70');
    await ensureColumn(db, 'team_players', 'energy', 'integer NOT NULL DEFAULT 80');

    await ensureColumn(db, 'match_squad', 'shirtNumber', 'integer NOT NULL DEFAULT 0');
    await ensureColumn(db, 'match_squad', 'age', 'integer NOT NULL DEFAULT 18');

    await runSql(db, fs.readFileSync(schemaSqlFile, 'utf8'));
    await runSql(db, fs.readFileSync(dataSqlFile, 'utf8'));
    await runSql(db, fs.readFileSync(rivalsSqlFile, 'utf8'));
    await runSql(db, fs.readFileSync(playersSqlFile, 'utf8'));
    await runSql(db, fs.readFileSync(coachesSqlFile, 'utf8'));

    console.log(`Initial world cup data seeded in: ${dbFile}`);
    console.log(`Schema applied from: ${schemaSqlFile}`);
    console.log(`Reference data applied from: ${dataSqlFile}`);
    console.log(`Rivalry matrix applied from: ${rivalsSqlFile}`);
    console.log(`Real team squads (23 players per team) seeded from: ${playersSqlFile}`);
    console.log(`Coach profiles seeded from: ${coachesSqlFile}`);
  } finally {
    await new Promise((resolve, reject) => {
      db.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack || error.message : error);
  process.exit(1);
});
