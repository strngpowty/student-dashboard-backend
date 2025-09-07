exports.up = function (knex) {
  return knex.schema
    .createTable('students', function (table) {
      table.increments('id').primary();
      table.string('first_name', 100).notNullable();
      table.string('last_name', 100).notNullable();
      table.string('email', 150).unique().notNullable();
      table.string('password', 255).notNullable();
      table.string('phone', 20);
      table.string('city', 100);
      table.string('state', 100);
      table.string('country', 100);
      table.string('photo_url', 255);
      table.string('photo_public_id', 255); 
      table.timestamps(true, true);
    })
    .createTable('exams', function (table) {
      table.increments('id').primary();
      table.integer('student_id').unsigned().references('id').inTable('students').onDelete('CASCADE');
      table.string('exam_name', 100).notNullable();
      table.enum('status', ['current', 'completed']).defaultTo('current');
      table.integer('score');
      table.datetime('taken_at');
      table.timestamps(true, true);
    })
    .createTable('practice_exams', function (table) {
      table.increments('id').primary();
      table.integer('student_id').unsigned().references('id').inTable('students').onDelete('CASCADE');
      table.string('exam_name', 100).notNullable();
      table.enum('status', ['new', 'completed']).defaultTo('new');
      table.integer('score');
      table.datetime('taken_at');
      table.timestamps(true, true);
    })
    .createTable('notes', function (table) {
      table.increments('id').primary();
      table.integer('student_id').unsigned().references('id').inTable('students').onDelete('CASCADE');
      table.integer('exam_id').unsigned().references('id').inTable('exams').onDelete('CASCADE');
      table.text('note').notNullable();
      table.timestamps(true, true);
    })
    .createTable('scores', function (table) {
      table.increments('id').primary();
      table.integer('student_id').unsigned().references('id').inTable('students').onDelete('CASCADE');
      table.string('exam_type', 50).notNullable();
      table.integer('highest_score').defaultTo(0);
      table.integer('last_score').defaultTo(0);
      table.timestamps(true, true);
    });
};

exports.down = function (knex) {
  return knex.schema
    .dropTableIfExists('scores')
    .dropTableIfExists('notes')
    .dropTableIfExists('practice_exams')
    .dropTableIfExists('exams')
    .dropTableIfExists('students');
};