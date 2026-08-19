const answerBank=["Financial Position (Balance Sheet)","Liabilities","Assets","Capital","Tangible Asset","Intangible Asset","Current Liabilities","Non-Current Liabilities","Share Capital","Retained Earnings"];
const questions=[
{question:"This is the owner's interest or claims in the assets of a business after subtracting the interest of the creditors.",answer:"Capital"},
{question:"These are debts that are needed to be settled for a short period of time.",answer:"Current Liabilities"},
{question:"Comprises the overall net benefit or misfortune held within the trade after distribution to the proprietors within the form of dividends.",answer:"Retained Earnings"},
{question:"These are debts payable for a long term.",answer:"Non-Current Liabilities"},
{question:"It follows the accounting equation A = L + C.",answer:"Financial Position (Balance Sheet)"},
{question:"These are properties or economic resources owned by the business.",answer:"Assets"},
{question:"Examples of these are Cash, Equipment, Building and Land.",answer:"Tangible Asset"},
{question:"Speaks to the sum invested by the proprietors within the entity.",answer:"Share Capital"},
{question:"These are debts or legal obligations of the business to individuals or other businesses.",answer:"Liabilities"},
{question:"Examples are franchise, patents, trademark, copyright, and goodwill.",answer:"Intangible Asset"}];
function shuffle(a){const c=[...a];for(let i=c.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[c[i],c[j]]=[c[j],c[i]]}return c}
function getChoices(correct){return shuffle([...shuffle(answerBank.filter(x=>x!==correct)).slice(0,3),correct])}
