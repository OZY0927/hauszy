import test from 'node:test';
import assert from 'node:assert/strict';
import {categoryColor,categoryTextColor,cleanCategoryColors,defaultCategoryColor,withCategoryColors,CATEGORY_PALETTE} from '../lib/category-colors.js';

test('category badge uses the admin colour, else a stable palette colour', () => {
 assert.equal(categoryColor({'New launch':'#FF0000'},'New launch'),'#ff0000');
 assert.equal(categoryColor({'New launch':'red'},'New launch'),defaultCategoryColor('New launch'));
 assert.ok(CATEGORY_PALETTE.includes(defaultCategoryColor('Subsale')));
 assert.equal(defaultCategoryColor('Subsale'),defaultCategoryColor(' subsale '));
});

test('badge text contrasts with the badge colour', () => {
 assert.equal(categoryTextColor('#ffeb3b'),'#111111');
 assert.equal(categoryTextColor('#1e3a8a'),'#ffffff');
});

test('saved colours drop removed categories and invalid values', () => {
 assert.deepEqual(cleanCategoryColors({A:'#112233',B:'#445566',C:'nope'},['A','C']),{A:'#112233'});
});

test('only real categories get a badge colour', () => {
 const [placeholder,none,real]=withCategoryColors([{mode:'Project'},{mode:''},{mode:'New launch'}],{'New launch':'#00aa00'});
 assert.equal(placeholder.modeColor,undefined);
 assert.equal(none.modeColor,undefined);
 assert.equal(real.modeColor,'#00aa00');
});
