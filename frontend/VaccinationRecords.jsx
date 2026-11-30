import NurseSchedule from '../shared/NurseSchedule'
import { Filters, useStatus } from '../1.2.2/VaccinationFilters'
export default function Records(props) { return <NurseSchedule {...props} category="vaccination" Filters={Filters} useStatus={useStatus} /> }
