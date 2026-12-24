const path = require('path')
const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)
const shared = path.resolve(__dirname, '../lib')
const entry = path.join(__dirname, 'index.ts')

// The logic in ../lib is shared with the website. Its packages must come from mobile/node_modules, or two copies of React load.
config.watchFolders = [shared]
config.resolver.resolveRequest = (context, name, platform) =>
  context.resolveRequest(context.originModulePath.startsWith(shared) && !name.startsWith('.') ? { ...context, originModulePath: entry } : context, name, platform)

module.exports = config
