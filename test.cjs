const {analyse,compose}=require('./engine.js')
const assert=require('node:assert/strict')
const cases=[
['Build a modern website quickly.',['Build a website'],/Launch: To be confirmed/],
['Build a website but do not include payments.',['Build a website'],/Exclusion: do not include payments/],
['We will provide photos by March 1.',[],/Launch: To be confirmed/],
['Launch by June 1. Launch by July 1.',[],/Launch: To be confirmed/],
['Maybe add a blog.',[],/Features: To be confirmed/],
['Create a logo.',['Create a logo'],/Deliverable: Create a logo/],
['Add a contact form.',['Add a contact form'],/Features: Add a contact form/],
['Build a 5-page website with a contact form.',['Build a 5-page website','a contact form'],/Scope: 5-page/],
['Launch by May 15.',[],/Launch: by May 15/],
['Our budget is $2,500.',[],/Constraints: Our budget is \$2,500/],
['Use WordPress.',[],/Constraints: Use WordPress/],
['A simple app. No login.',['An app'],/Exclusion: No login/],
['Build a portal. We may need payments.',['Build a portal'],/Features: To be confirmed/],
['We’ll send photos by 12 May. Launch ASAP.',[],/Content: We’ll send photos by 12 May/],
['A website with a booking form.',['A website','a booking form'],/Features: a booking form/],
['Done when all tests pass.',[],/Approval: Done when all tests pass/],
['Create a poster. Budget ₹800.', ['Create a poster'],/Constraints: Budget ₹800/],
['Login is optional. Checkout is not required.',[],/Exclusion: Checkout is not required/],
['Build a dashboard.\nAdd search.\nNo payments.', ['Build a dashboard','Add search'],/Exclusion: No payments/],
['Build a website. We will supply content by Monday. Launch by Friday.',['Build a website'],/Launch: by Friday/]
]
let passed=0,quotes=0
for(const [s,tasks,pattern] of cases){
 try{
 const rows=analyse(s),output=compose(rows)
 for(const f of rows)if(f.status!=='Missing'){
  assert(f.quote);assert.equal(s.slice(f.start,f.start+f.quote.length),f.quote);quotes++
 }
 assert.deepEqual(output.tasks,tasks)
 assert.match(output.brief,pattern)
 if(s.startsWith('Launch by June'))assert.match(output.questions[0],/June 1.*July 1/)
 if(s.startsWith('Our budget'))assert(!output.questions.join().includes('“Our”'))
 passed++;console.log('PASS',s.replaceAll('\n',' '))
 }catch(e){console.error('FAIL',s,e.message);process.exitCode=1}
}
console.log(passed+'/'+cases.length+' scenarios passed. '+quotes+' exact source spans checked.')
