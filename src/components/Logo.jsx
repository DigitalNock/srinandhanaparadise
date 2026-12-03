export default function Logo({ plate = true, className = 'h-12', ...rest }) {
  const img = (
    <img
      src={`${import.meta.env.BASE_URL}logo.png`}
      alt="Sri Nandana Paradise"
      draggable={false}
      className={`block w-auto select-none ${className}`}
      {...rest}
    />
  )

  if (!plate) return img

  // dark background par cream plate, taaki dark green text saaf dikhe
  return (
    <span className="inline-flex items-center rounded-2xl bg-cream px-3 py-1.5 shadow-lg shadow-black/20">
      {img}
    </span>
  )
}