import {syncIllustrations,listSceneIllustrations,readIllustration} from '../../lib/novel-reader/illustrations.mjs';
import {captureCurrentFrontMatter} from '../../lib/novel-reader/frontMatter.mjs';
import {createReaderHandler} from '../../lib/novel-reader/handler.mjs';
import {authenticateBookRequest} from '../../lib/novel-book/loadBookSnapshot.mjs';
import {localRequest} from '../../lib/novel-local-review/store.mjs';
export const config={api:{bodyParser:{sizeLimit:'2mb'}}};
// Local persistent store. Hosted publication requires a durable shared store first.
export default createReaderHandler({enabled:localRequest,readAsset:readIllustration,sceneAssets:listSceneIllustrations,syncAssets:async(req,identity)=>{const {client,userId}=await authenticateBookRequest(req.headers.authorization);if(userId!==identity.id)throw Object.assign(Error('READER_AUTHOR_ONLY'),{status:403});return syncIllustrations(client);},captureFrontMatter:async(req,identity)=>{const {client,userId}=await authenticateBookRequest(req.headers.authorization);if(userId!==identity.id)throw Object.assign(Error('READER_AUTHOR_ONLY'),{status:403});return captureCurrentFrontMatter(client,userId);},authenticate:async authorization=>{
 const {client,userId}=await authenticateBookRequest(authorization);
 const {data,error}=await client.auth.getUser();
 if(error||data?.user?.id!==userId)throw Object.assign(Error('READER_LOGIN_REQUIRED'),{status:401});
 return {id:userId,verifiedEmail:data.user.email_confirmed_at?data.user.email?.trim().toLowerCase():null};
}});
