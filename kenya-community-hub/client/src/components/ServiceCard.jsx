
import {
  BriefcaseBusiness,
  GraduationCap,
  Sprout,
  Store,
  MapPin,
  Building2,
  MessageSquare,
  HandHelping,
  ArrowUpRight
} from 'lucide-react'

const iconMap = {
  jobs: BriefcaseBusiness,
  education: GraduationCap,
  agriculture: Sprout,
  marketplace: Store,
  community: MapPin,
  huduma: Building2,
  voice: MessageSquare,
  help: HandHelping
}

export default function ServiceCard({ service }) {
  const Icon = iconMap[service.icon]

  return (
    <a
      href={service.href}
      className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-xl"
    >
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-kenya-green transition group-hover:bg-kenya-green group-hover:text-white">
        <Icon size={25} />
      </div>

      <h3 className="font-heading text-lg font-extrabold text-gray-900">
        {service.name}
      </h3>

      <p className="mt-2 text-sm leading-6 text-gray-500">
        {service.description}
      </p>

      <div className="mt-5 flex items-center gap-2 text-sm font-bold text-kenya-green">
        Explore service
        <ArrowUpRight size={16} />
      </div>
    </a>
  )
}