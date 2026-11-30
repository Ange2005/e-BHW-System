import NurseSchedule from '../shared/NurseSchedule'
import { Filters, useStatus } from '../1.3.2/PrenatalFilters'
export default function Records(props) { return <NurseSchedule {...props} category="prenatal" Filters={Filters} useStatus={useStatus} /> }
