'use strict';
// Pure analysis. Every citation points into the untouched input string.
function analyse(message) {
  const findings = [], launches = []
  const prompts = {
    Deliverable: 'What should I deliver at the end of this project?',
    Scope: 'Which pages, screens or components are included, and how many?',
    Features: 'What must users be able to do on day one?',
    Launch: 'What is the target launch date?',
    Content: 'Who will provide the copy, images and other assets, and when?',
    Approval: 'What tests must pass, and who will sign off?',
    Constraints: 'Are there budget, platform or technical limits to follow?'
  }
  function put(status, label, value, quote='', start=0, question='', task=false) {
    let row = {id:findings.length,status,label,value,quote,start,question,task}
    findings.push(row)
    return row
  }
  const date = /\b(?:\d{1,4}[./-]\d{1,2}(?:[./-]\d{1,4})?|(?:\d{1,2}(?:st|nd|rd|th)?\s+)?(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s+\d{1,2}(?:st|nd|rd|th)?)?(?:,?\s+20\d\d)?|(?:\d+|one|two|three|four) (?:business )?(?:days?|weeks?|months?)|(?:next |this )?(?:mon|tues|wednes|thurs|fri|satur|sun)day|tomorrow|today|next week)\b/i
  const deliver = /\b(web ?site|sites?|web ?app|apps?|application|landing page|dashboard|portal|store|shop|portfolio|brochure|branding|logo|poster|slides?|presentation|video|campaign|newsletter|flyer|[a-z]+book|report|platform|prototype|wireframes?|mockups?|banners?|templates?|animation|software|plugin|extension|chatbot|game|blog|api|redesign|design system|catalogue|catalog)\b/i
  const capability = /\b(contact form|forms?|booking|reservations?|checkout|payments?|cart|analytics|login|log in|sign[ -]?(?:in|up)|authentication|stripe|paypal|seo|search|filters?|cms|registration|map|chat|notifications?|calendar|tracking|download|upload|integrat\w*|features?|responsive|mobile[- ]friendly|subscribe|users? (?:can|should|must)|allow|support|add|include|enable)\b/i
  const scope = /\b(?:\d+|a|one|two|three|four|five|six|seven|eight|nine|ten)[- ](?:pages?|screens?|sections?|slides?|views?|banners?|posters?|versions?|videos?)\b|\b(?:pages|screens|sections|home|about us|pricing|faq|services|gallery)\b/i
  const content = /\b(content|copy|text|images?|photos?|assets?|materials|graphics|logo|branding|pictures?|photographs?|articles?|captions?)\b/i
  const owns = /\b(provid\w*|suppl\w*|send\w*|share\w*|responsible|handle\w*|writ\w*|prepar\w*|own\w*|manage\w*|from us|from you|ready|due|deliver\w*|host\w*|maintain\w*|by client)\b/i
  const constraint = /[$₹€£]|\b(budget|cost|inr|usd|rs\.?|rupees|limit|platform must|must use|use|using|under|built (?:on|in|with)|wordpress|webflow|shopify|wix|figma|react|html|accessibility|wcag|android|ios|only)\b/i
  const optional = /\?|\b(maybe|might|may (?!\d)|possibly|perhaps|could|optional|ideally|preferably|if|unless|or|around|roughly|about \d|probably|consider\w*|unsure|not sure|unknown|tbd|tbc|to be confirmed|not (?:yet |decided|confirmed)|would be nice|nice to have|later|undecided|potentially|hopefully)\b/i
  const vague = /\b(as soon as possible|asap|quickly|quick|soon|urgent(?:ly)?|flexible|modern|sleek|clean|beautiful|simple|nice|fast|easy|professional|minimal(?:ist)?|premium|basic|intuitive|user[- ]friendly|cool|affordable|cheap|reasonable|a few|some|several|etc)\b/gi
  // Split action boundaries, preserving commas in dates, amounts and page lists.
  const boundary = /[\n;•]+|[.!?](?=\s|$)|(?:,\s*|\s+)(?:but\s+|and\s+)?(?=(?:maybe|perhaps|possibly|no |without |do not |don['’]t |exclude |we(?:['’]ll| will| can| provide)|i(?:['’]ll| will| can| provide)|you (?:will|must)|the client |client will|launch |go live|budget|deadline|include |add |using |built (?:on|in) |with )\b)/gi
  let cursor = 0
  function read(from,to) {
    const text = message.slice(from,to).trim().replace(/^[-*]\s+/, '').replace(/[,;.!]+$/,'').trim()
    if (!text || /^(?:hey|hi|hello|thanks|please|with|and|but|thank you|we would like to|we want|our|my|the)$/i.test(text)) return
    const start = message.indexOf(text,from)
    function flag(label,q,phrase=text,index=0){
      return put('Unclear',label,'To be confirmed',phrase,start+index,q)
    }
    function fact(label,value=text,task=false,quote=text,at=0){
      return put('Confirmed',label,value,quote,start+at,'',task)
    }
    if (/\b(?:not|never)\s+(?:a |an )?(?:needed|required|included|allowed|in scope|part of)\b/i.test(text)){fact('Exclusion');return}
    if (/\b(?:might|maybe|perhaps|may|could)\s+(?:also )?(?:need|want|include|add|build|use)\b/i.test(text)||optional.test(text)||/\bnot\s+(?:necessary|planned|wanted)\b/i.test(text)) {
      const label = /launch|deadline|go live/i.test(text)?'Launch':content.test(text)&&owns.test(text)?'Content':capability.test(text)||/blog/i.test(text)?'Features':scope.test(text)?'Scope':constraint.test(text)?'Constraints':'Decision'
      flag(label,'Can you clarify whether this is required for the first delivery — “'+text.slice(0,100)+'”?')
      return
    }
    if (/\b(no|without|exclude\w*|do not|don['’]t|must not|avoid|never|not required|not needed|cannot|not included|out of scope)\b/i.test(text)){
      if (/\bno (?:set |fixed |final )?(deadline|date|budget|content|idea)\b/i.test(text)) {
        let label=/deadline|date/i.test(text)?'Launch':/budget/i.test(text)?'Constraints':'Content'
        flag(label,prompts[label])
      } else fact('Exclusion')
      return
    }
    const timing = text.match(date)
    const asset = content.test(text) && owns.test(text) && !/^(build|create|design|deliver) (a |an )?(new )?(logo|website|site|app)/i.test(text)
    const acceptance = /done when|accepted when|acceptance|sign[- ]?off|approv\w*|complete when|success criteria|must pass|must work|tested|tests pass/i.test(text)
    const unclear = [...text.matchAll(vague)]
    let clean = text.replace(vague,' ').replace(/\s+/g,' ').replace(/ (?:and|by|with|in|a|an|is|as)$/i,'').trim()
    for (const m of unclear) {
      const word=m[0]
      const label=/soon|quick|asap|urgent/i.test(word)?(asset?'Content':'Launch'):/cheap|afford|reasonable/i.test(word)?'Constraints':/few|some|several|etc/i.test(word)?'Scope':'Quality'
      flag(label,label==='Quality'?'What would “'+word+'” look like? Please share an example or a measurable target.':prompts[label],word,m.index)
    }
    if (!clean) return
    if (acceptance) {if(!unclear.length)fact('Approval');return}
    if (asset) {if(!unclear.length)fact('Content');return}
    if (/\b(?:provide|supply|manage|host|maintain|responsible for|handle)\b/i.test(clean)&&!deliver.test(clean)){fact('Responsibility',clean);return}
    const when = timing && !/^(?:may|mar)$/i.test(timing[0])
    if(when&&/\b(?:by|before|within|due|launch|deadline)\b/i.test(text)&&/\b(?:revised|changed to|instead|now due|pushed to)\b/i.test(text)){flag('Launch','Which date is the current deadline?');return}
    if (when && /\b(?:by|on|before|due|launch|within|in|deadline|delivery)\b/i.test(text)===false && /\b(?:budget|cost)\b/i.test(text)){fact('Constraints');return}
    if (when) {
      let part = timing[0]
      const milestone = /\b(draft|milestone|first review|feedback|design review|kickoff|starts?)\b/i.test(clean)
      if(milestone){fact('Milestone');return}
      if (/\b(?:by|before|on|in|within|due|launch|delivery|deadline|live|ready|finish|complete|ship|deliver)\b/i.test(text)) {
        let prefix=text.slice(0,timing.index).match(/(?:by|within|before|on|in)\s+$/i)?.[0]||''
        const phrase=prefix+part
        launches.push(fact('Launch',phrase,false,phrase,timing.index-prefix.length))
        clean=clean.replace(phrase,'').replace(/\s+/g,' ').trim()
        if(!clean||/^(launch|deadline|due|go live|delivery|ready|finish|ship|deliver|we need it|it is due)[: ]*$/i.test(clean))return
      } else {flag('Date','What does “'+part+'” refer to?');return}
    }
    if (/^(?:we need|we want|i need|need|it should be|launch|it must be|we need it|build|deadline|budget|content|features?|pages?)[: ]*$/i.test(clean)){
      if(!unclear.length)flag('Decision','Can you specify what you mean by “'+text+'”?')
      return
    }
    if(unclear.length && !deliver.test(clean)&&!capability.test(clean)&&!constraint.test(clean))return
    if(/\b(?:not|never|unsure|uncertain|possibly|depends|pending)\b/i.test(clean)){flag('Decision','Can you clarify “'+text.slice(0,90)+'”?');return}
    const isScope=scope.test(clean),isProduct=deliver.test(clean),isFeature=capability.test(clean)
    const specific=clean.replace(/\b([Aa]) (?=app\b|application\b|illustration\b)/g,'$1n ').replace(/^(?:with|including|featuring)\s+/i,'')
    if(constraint.test(clean)&&(!isProduct||/^(?:using|use|built |budget)/i.test(clean))){fact('Constraints',clean);return}
    if(isProduct && (!isFeature || !/^(?:with|add|include|enable)\b/i.test(clean))) {
      const keyword=specific.match(deliver)[0]
      const supporting=unclear.length?keyword:text
      fact('Deliverable',specific,true,supporting,text.indexOf(supporting))
      const count=clean.match(scope)
      if(count&&text.includes(count[0])&&/\d|[- ](?:pages?|screens?|sections?|slides?)/i.test(count[0]))fact('Scope',count[0],false,count[0],text.indexOf(count[0]))
      if(isFeature)fact('Features',specific)
      if(constraint.test(clean))fact('Constraints',specific)
    } else if (isFeature) fact('Features',specific,true)
    else if(isScope&&!unclear.length)fact('Scope',specific,true)
    else if(content.test(clean))flag('Content',prompts.Content)
    else if(!unclear.length)flag('Decision','What should the brief say about “'+text.slice(0,90)+'”?')
  }
  for(const m of message.matchAll(boundary)){
    const prior=message.slice(cursor,m.index)
    if(!/^[.!?;\n•]/.test(m[0]) && /\b(?:should|please|must|to|will|can|can you|need to|won't|can we|could you|would you)\s*$/i.test(prior))continue
    if(!/^[.!?;\n•]/.test(m[0]) && /^(our|my|the|a|an|we['’]d like to|we want to|please|can you|we need to|we plan to|should|must|will|it should|it must|the website should|it should be|we expect to|we need it to)$/i.test(prior.trim()))continue
    if(!/^[.!?;\n•]/.test(m[0]) && (optional.test(prior)||/\b(?:not|no|without|avoid|never|exclude|don['’]t)\b/i.test(prior)) && !/^(?:we|i|you|client|the client|launch|deadline|budget)\b/i.test(message.slice(m.index+m[0].length)))continue
    read(cursor,m.index+(m[0]==='?'?1:0));cursor=m.index+m[0].length
  }
  read(cursor,message.length)
  if(new Set(launches.map(x=>x.value.toLowerCase())).size>1){
    for(const x of launches) Object.assign(x,{status:'Unclear',value:'To be confirmed',question:'Which launch date should we use? The request mentions '+launches.map(y=>'“'+y.quote+'”').join(' and ')+'.'})
  }
  for(const [label,prompt] of Object.entries(prompts)){
    if(!findings.some(x=>x.label===label))put('Missing',label,'To be confirmed','',0,prompt)
  }
  return findings
}
function compose(rows){
  const rank=['Deliverable','Launch','Scope','Features','Quality','Content','Approval','Constraints','Decision']
  const questions=[...new Set(rows.filter(x=>x.question).sort((a,b)=>Number(!a.question.startsWith('Which launch date'))-Number(!b.question.startsWith('Which launch date'))||rank.indexOf(a.label)-rank.indexOf(b.label)).map(x=>x.question))]
  const tasks=[...new Set(rows.filter(x=>x.task&&x.status==='Confirmed').map(x=>x.value))]
  const groups=new Map()
  const order=['Deliverable','Scope','Features','Exclusion','Content','Responsibility','Launch','Milestone','Approval','Constraints','Quality','Decision']
  for(const item of rows){
    if(!groups.has(item.label))groups.set(item.label,new Set())
    groups.get(item.label).add(item.value)
  }
  return {brief:[...groups].sort(([a],[b])=>order.indexOf(a)-order.indexOf(b)).map(([k,v])=>k+': '+[...v].join(' · ')).join('\n'),tasks,questions}
}
if(typeof module!=='undefined')module.exports={analyse,compose}
