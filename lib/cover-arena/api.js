import { createArenaHandlers } from './handlers'
import { getArenaDatabase, authenticate, guestIdentity } from './server'
import { searchVideosByTopic } from '../youtube'

export const arenaHandlers = createArenaHandlers({ getDatabase: getArenaDatabase, authenticate, guestIdentity, searchVideos: searchVideosByTopic })
