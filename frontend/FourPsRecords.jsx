import NurseSchedule from '../shared/NurseSchedule'
import { Filters, useStatus } from '../1.4.2/FourPsFilters'
export default function Records(props) { return <NurseSchedule {...props} category="4ps" Filters={Filters} useStatus={useStatus} /> }
