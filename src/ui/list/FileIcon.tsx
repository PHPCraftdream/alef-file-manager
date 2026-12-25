import { useEffect, useState } from 'react';
import { IconLoader, iconTarget, pngUrl } from '../../logic/icons';
import { errorCode, fileIcon } from '../../native/files';

const loader = new IconLoader({
  fetch: async key => pngUrl(await fileIcon(iconTarget(key))),
  isBusy: error => errorCode(error) === 'BUSY',
  delay: (run, millis) => { setTimeout(run, millis); },
});

export default function FileIcon({ icon }: { icon: string }) {
  const [, setArrived] = useState(0);
  const url = loader.get(icon);

  useEffect(() => loader.want(icon, () => setArrived(count => count + 1)), [icon]);

  return url
    ? <img src={url} alt="" width={16} height={16} className="me-2 h-4 w-4 shrink-0" />
    : <span aria-hidden="true" className="me-2 h-4 w-4 shrink-0 rounded-sm bg-[#3a5a6e]" />;
}
