import LoanEligibilityPage,{loanEligibilityMetadata} from '../../../../components/pages/LoanEligibilityPage';

export const metadata=loanEligibilityMetadata('en');

export default function Page(props){return <LoanEligibilityPage {...props} locale="en"/>}
