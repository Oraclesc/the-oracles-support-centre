// Enrich Marseille guides with interpretations anchored in each card's own source record.
// The page distinguishes Marseille trumps, court figures and numbered pip cards.
const fs=require("fs"),path=require("path"),vm=require("vm");
const root=path.join(__dirname,".."),box={};vm.createContext(box);
vm.runInContext(fs.readFileSync(path.join(root,"data/marseille-data.js"),"utf8")+";this.cards=marseilleCards;",box);
const cards=box.cards;
const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const replace=(html,heading,body)=>{
 const h=heading.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
 const re=new RegExp('(<article class="tool-card"><h2>'+h+'</h2><p>)[\\s\\S]*?(</p></article>)');
 if(!re.test(html)) throw Error("Missing section "+heading);
 return html.replace(re,(_,a,b)=>a+esc(body)+b);
};
const suitLens={
 "Major Arcana":"archetypal themes, choices and wider transitions",
 Cups:"emotional exchange, care and belonging",
 Pentacles:"material conditions, effort and sustainable resources",
 Swords:"thought, communication, conflict and discernment",
 Wands:"initiative, desire, enterprise and creative energy"
};
const questions={
 "Major Arcana":"What wider pattern or choice is this image asking me to examine, and what in the question supports that reading?",
 Cups:"What is being offered, received, withheld or needed emotionally—and what observable behaviour would clarify the situation?",
 Pentacles:"What practical resource, routine, responsibility or boundary would make this situation more sustainable?",
 Swords:"Which fact, assumption, conversation or boundary needs closer examination before I decide?",
 Wands:"Where is energy gathering, and what deliberate action would turn enthusiasm into progress?"
};
function enrich(c){
 const file=path.join(root,c.guideUrl);
 let html=fs.readFileSync(file,"utf8");
 const suit=c.suit||"Major Arcana",major=suit==="Major Arcana",rank=c.name.split(" ")[0];
 const court=["Page","Knight","Queen","King"].includes(rank);
 const keywords=(c.keywords||[]).join(", ");
 const core=c.upright,shadow=c.reversed;
 const lens=major?"the trump's image, number and place in the sequence":court?"the court role, figure's posture and attributes":"the number, suit and actual pip arrangement";
 const focus=major?"a wider life theme":court?"a way of expressing the suit's qualities":"a pattern developing through the numbered suit";
 const context="Begin with the card's own Marseille tradition rather than importing a Rider–Waite scene. "+core+" The source keywords are "+keywords+". Read these as interpretive starting points, then test them against the spread position and the facts of the question.";
 const love="In a relationship reading, "+c.name+" brings "+(c.keywords||[])[0]+" into focus. "+(suit==="Cups"?"Consider emotional availability, reciprocity, care and whether people can speak openly.":suit==="Pentacles"?"Consider reliability, shared responsibilities, practical support and whether promises are matched by consistent effort.":suit==="Swords"?"Consider communication, assumptions, boundaries and the difference between a difficult conversation and an unresolvable conflict.":suit==="Wands"?"Consider attraction, enthusiasm, independence and whether both people want a compatible direction.":"Consider the values and choices shaping the connection.")+" The card cannot reveal another person's private thoughts; use it to reflect on observable behaviour and direct communication. "+shadow;
 const career="For work, study or money, read "+c.name+" through "+suitLens[suit]+". "+(suit==="Pentacles"?"List the resources, skills, time and costs involved; identify what can be measured before making a commitment.":suit==="Swords"?"Separate verified information from assumptions, clarify the decision and make expectations explicit.":suit==="Wands"?"Turn the impulse to act into a sequence of achievable steps, with a realistic check on timing and capacity.":suit==="Cups"?"Consider collaboration and motivation while also checking practical requirements, workload and boundaries.":"Consider the larger responsibility or transition, then identify which decisions are genuinely yours to make.")+" "+core+" A useful follow-up is: "+questions[suit];
 const growth="For personal reflection, examine how "+(c.keywords||[])[0]+" interacts with "+(c.keywords||[])[1]+". "+(major?"What does this trump challenge you to recognise, change or accept?":court?"Which quality of the court figure would be helpful in moderation, and what would it look like if taken too far?":"How does the numbered stage change the way the suit's theme is experienced?")+" Compare the upright theme with this caution: "+shadow+" Choose one small behaviour to observe rather than treating the card as a fixed description of your personality.";
 const symbolism=major?"Study "+c.frenchName+" in the actual Marseille image. Describe the figure or figures, posture, gaze, objects, clothing, colour and direction before assigning meaning. Then consider how the visible composition relates to "+keywords+". Do not assume details that are not present in the deck image.":court?"Study the Marseille court figure directly: posture, gaze, clothing, held objects, direction and relation to the card's borders. Consider how the figure expresses "+keywords+" within the "+suit+" suit. Do not assume that the figure must represent a particular person.":"This is a Marseille "+suit+" pip card, not an illustrated scene. Count the emblems in the supplied image; describe their spacing, symmetry, orientation, ornament and any central or connecting forms. Then consider how the number and "+suit+" suit combine to express "+keywords+". Do not invent a narrative that the image does not show.";
 const advice="A grounded reading of "+c.name+" starts with "+lens+". Its central source meaning is: "+core+" Its contrasting caution is: "+shadow+" Ask: "+questions[suit]+" Then name one piece of evidence that would support your interpretation and one that might challenge it. Keep any next step proportionate and within your control.";
 html=replace(html,"What This Card Brings Into Focus",context);
 html=replace(html,"Love & Relationships",love);
 html=replace(html,"Career & Work",career);
 html=replace(html,"Personal Growth",growth);
 html=replace(html,"Symbolism & Visual Study",symbolism);
 html=replace(html,"Practical Advice",advice);
 const marker='<section class="tool-panel" style="margin-top:22px"><h2>Reading the Marseille Tradition</h2>';
 if(!html.includes(marker)) throw Error("Missing tradition section in "+c.guideUrl);
 const method=major?"This is a Marseille trump. Read its traditional image and sequence position before applying modern keywords.":court?"This is a Marseille court card. The figure, posture and attributes matter; it is not a numbered pip card.":"This is a Marseille numbered pip card. Read number and suit together, then inspect the actual emblem arrangement. Do not substitute a Rider–Waite narrative scene.";
 const extra='<section class="tool-panel" style="margin-top:22px"><h2>A closer Marseille reading</h2><p>'+esc(method)+'</p><p><strong>Interpretive focus:</strong> '+esc(focus)+'. '+esc(core)+'</p><p><strong>Alternative to test:</strong> '+esc(shadow)+'</p><p><strong>Question to take into a spread:</strong> '+esc(questions[suit])+'</p><p>Keep observation, tradition and personal application distinct. First describe what the card actually shows; next state the traditional theme; finally explain why that theme may or may not fit the question.</p></section>';
 html=html.replace(marker,extra+marker);
 fs.writeFileSync(file,html);
}
for(const c of cards){if(!c.guideUrl||!c.upright||!c.reversed)throw Error("Incomplete Marseille source record: "+c.name);enrich(c);}
console.log("Enriched "+cards.length+" Marseille guides with card-specific source meanings, tradition-aware visual study and grounded applications.");
