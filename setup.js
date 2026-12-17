(()=>{
const host='inappropriate-viper-d2b70a2b84b5-1253638853.tcloudbaseapp.com';
const pub='sb_publishable_ewNkO_IMSj7pLfOLL3yg0Q_HhMp-SBH';
const base='https://cydjvgbjvgtcvthtqhpn.supabase.co';

const home=new URL('./',document.currentScript.src);
const game=document.currentScript.dataset.game||'chronicles_the_seventh_sunrise';
if(location.hostname!==host && location.hostname!=="ivanyangyangxi.github.io")return;
window.workshop=ShanQueWorkshop.create({home,game,env:location.hostname===host?'inappropriate-viper-d2b70a2b84b5':null,endpoint:base+'/functions/v1/shanque-cloud',publishableKey:pub});
})();