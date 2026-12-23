import path from 'node:path';
import { randomUUID } from 'node:crypto';

// Development Webpack emits this JSON while Pages readers can load it concurrently.
// Keep the previous complete file visible until the replacement is complete.
export function atomicFontManifestFileSystem(original) {
  const wrapped = Object.create(original);
  wrapped.writeFile = function (filename, ...args) {
    if (typeof filename !== 'string' || !['next-font-manifest.json', 'pages-manifest.json'].includes(path.basename(filename))) {
      return original.writeFile.call(original, filename, ...args);
    }
    const callback = args.pop();
    const temporary = `${filename}.${process.pid}.${randomUUID()}.tmp`;
    original.writeFile.call(original, temporary, ...args, (error) => {
      if (error) return original.unlink.call(original, temporary, () => callback(error));
      original.rename.call(original, temporary, filename, (renameError) => {
        if (renameError) return original.unlink.call(original, temporary, () => callback(renameError));
        callback(null);
      });
    });
  };
  return wrapped;
}

export class AtomicFontManifestPlugin {
  apply(compiler) {
    compiler.hooks.afterEnvironment.tap('AtomicFontManifestPlugin', () => {
      compiler.outputFileSystem = atomicFontManifestFileSystem(compiler.outputFileSystem);
    });
  }
}
