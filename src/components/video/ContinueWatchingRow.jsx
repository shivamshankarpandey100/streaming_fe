export default function ContinueWatchingRow({ videos }) {
  if (!videos.length) return null;

  return (
    <>
      <h3 className="text-lg font-semibold mb-2">
        Continue Watching
      </h3>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {videos.map((v) => (
          <img
            key={v.id}
            src={v.thumbnail}
            className="w-40 rounded cursor-pointer"
          />
        ))}
      </div>
    </>
  );
}
