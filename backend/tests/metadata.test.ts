import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { models, publicModel, writableModel, writeSchema } from '../src/metadata.js';
test('existing Prisma models are loaded',()=>assert.ok(models.has('PlanningCycle') && models.has('Task')));
test('sensitive models cannot be accessed through generic endpoints',()=>{assert.equal(publicModel('JournalEntry'),false);assert.equal(writableModel('AuditLog'),false);});
test('write schema rejects unexpected fields',()=>{assert.equal(writeSchema('Task').safeParse({malicious:true}).success,false);});
test('write schema requires meaningful PlanningCycle and Task names',()=>{
  assert.equal(writeSchema('PlanningCycle').safeParse({name:'   ',startDate:'2027-01-01',endDate:'2027-03-31'}).success,false);
  assert.equal(writeSchema('Task').safeParse({title:'   '}).success,false);
});
test('AuditLog uses the actual old and new value field names',()=>{
  const auditModel=models.get('AuditLog');
  assert.ok(auditModel);
  const names=new Set(auditModel.fields.map(f=>f.name));
  assert.equal(names.has('oldValue'),true);
  assert.equal(names.has('newValue'),true);
  assert.equal(names.has('previousValues'),false);
  assert.equal(names.has('newValues'),false);
});
