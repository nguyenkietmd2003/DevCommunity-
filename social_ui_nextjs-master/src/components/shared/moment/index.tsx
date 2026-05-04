import { APPLICATION_DATE_FORMAT, TIME_STAMP_FORMAT } from '@utils/constant';
import moment from 'moment'




interface Props{
    time:string
}

function BaseMoment(props:Props) {
    const {time} = props;
    if(!time) return <>-</>

    return (
        <>
      <p className="mb-0">{moment(time).format(TIME_STAMP_FORMAT)}</p>
      <p className="mb-0">{moment(time).format(APPLICATION_DATE_FORMAT)}</p>
        </>
    )
}
export default BaseMoment;
