import { Grid } from '@mui/material'
import { Link } from 'react-router'
import { Montserrat, MontserratBold, NeonPaper } from './Custom'

export default function Error() {
    return (
        <Grid container direction="column" justifyContent="center" alignItems="center" sx={{ maxWidth: '100%', maxHeight: '100%', height: '100vh' }}>
            <NeonPaper sx={{ textAlign: 'center' }}>
                <MontserratBold variant="h1">
                    404
                </MontserratBold>
                <MontserratBold variant="h4">
                    The page you were looking for does not exist
                </MontserratBold>
                <Montserrat variant="h5">
                    You weren&apos;t supposed to see this
                </Montserrat>
                <Montserrat variant="h6">
                    Return to the <Link to="/home" style={{ textDecoration: 'underline' }}>
                        home page
                    </Link> and remember, you haven&apos;t seen anything.
                </Montserrat>
            </NeonPaper>
        </Grid>
    )
}
