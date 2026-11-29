
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".primary-nav");
if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
  });
}
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

const programmeData = [
 {name:"Youth Development & Empowerment", challenge:"Many young people face barriers to employment, mentorship, skills development, career guidance and meaningful participation in society.", response:"Mentorship and positive role modelling; leadership and personal development; life-skills awareness; career guidance; information about opportunities; youth participation in community initiatives.", outcome:"Young people who are better informed, more confident, connected to opportunities and equipped to participate positively in their communities."},
 {name:"Education & Skills Development", challenge:"Access to learning support, digital knowledge, vocational training and lifelong learning opportunities is not always equal.", response:"Learning and educational awareness; digital literacy; skills-development opportunities; career and further-learning information; partnerships with training and education providers.", outcome:"Improved access to learning opportunities, skills and information that can support personal and economic development."},
 {name:"Hunger & Food Relief", challenge:"Food insecurity places pressure on households and can affect children's development, health, dignity and family well-being.", response:"Food-relief support; food donation and distribution partnerships; food-security awareness; identification of households requiring assistance; collaboration with relevant support organisations.", outcome:"Improved access to food support for households experiencing hardship and stronger community cooperation around food security."},
 {name:"Clothing & Basic-Needs Support", challenge:"Families experiencing financial hardship may struggle to access suitable clothing and essential household items.", response:"Clothing donation and collection initiatives; distribution of suitable clothing; basic-needs support where resources permit; partnerships with donors; responsible identification of households requiring assistance.", outcome:"Improved access to essential items while promoting dignity, respect and responsible distribution."},
 {name:"Health & Community Well-being", challenge:"Communities benefit from reliable health information, awareness initiatives and links to relevant support services. Substance abuse and social pressures can affect individual and family well-being.", response:"Health education and awareness; prevention-focused information; substance-abuse awareness; family and community well-being; collaboration with qualified service providers; referrals to appropriate support services.", outcome:"Better-informed communities and stronger connections to appropriate health and well-being support."},
 {name:"Community Development", challenge:"Sustainable development requires communities to participate in decisions and initiatives that affect their lives. Limited coordination and access to opportunities can make local ideas harder to turn into action.", response:"Community participation and consultation; partnerships between local stakeholders; community development initiatives; local problem-solving; information-sharing and opportunity awareness.", outcome:"Stronger community participation, improved cooperation and more inclusive development opportunities."}
];
function renderProgrammeExplorer(){
 const tabs=document.getElementById("programme-tabs");
 const detail=document.getElementById("programme-detail");
 if(!tabs||!detail)return;
 function select(index){
  tabs.querySelectorAll("button").forEach((b,i)=>b.setAttribute("aria-selected",String(i===index)));
  const p=programmeData[index];
  detail.innerHTML=`<p class="eyebrow blue">PROGRAMME ${String(index+1).padStart(2,"0")}</p><h2>${p.name}</h2>
   <div class="detail-block"><h3>The challenge</h3><p>${p.challenge}</p></div>
   <div class="detail-block"><h3>Our intended response</h3><p>${p.response}</p></div>
   <div class="detail-block"><h3>Our intended outcome</h3><p>${p.outcome}</p></div>
   <a class="text-link" href="mailto:limanihub@outlook.com?subject=Programme%20enquiry">Discuss this programme <span>→</span></a>`;
 }
 programmeData.forEach((p,i)=>{
  const b=document.createElement("button");
  b.type="button";b.className="programme-tab";b.textContent=p.name;b.setAttribute("role","tab");
  b.setAttribute("aria-selected",String(i===0));b.addEventListener("click",()=>select(i));tabs.appendChild(b);
 });
 select(0);
}
function renderHomeCards(){
 const root=document.getElementById("home-programmes");
 if(!root)return;
 const short=[
 ["01","Youth Development","Mentorship, leadership, life skills and access to opportunities."],
 ["02","Education & Skills","Learning support, digital literacy and skills pathways."],
 ["03","Food Relief","Food support and community food-security initiatives."],
 ["04","Clothing & Basic Needs","Dignified access to clothing and essential items."],
 ["05","Health & Well-being","Awareness, prevention information and support links."],
 ["06","Community Development","Participation, partnerships and local problem-solving."]
 ];
 root.innerHTML=short.map(x=>`<article class="info-card"><span class="card-kicker">FOCUS AREA ${x[0]}</span><h3>${x[1]}</h3><p>${x[2]}</p></article>`).join("");
}
renderProgrammeExplorer();renderHomeCards();
