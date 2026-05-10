import SwipeableViews from 'react-swipeable-views';
import { autoPlay } from 'react-swipeable-views-utils';
import MobileStepper from '@mui/material/MobileStepper';
import { Box, useTheme, Stack } from '@mui/material';
import { useState } from 'react';

const AutoPlaySwipeableViews = autoPlay(SwipeableViews);

export const ProductBanner = ({images}) => {

    const theme=useTheme()

    const [activeStep, setActiveStep] = useState(0);
    const maxSteps = images?.length || 0;

    const handleNext = () => {
        setActiveStep((prevActiveStep) => prevActiveStep + 1);
    };

    const handleBack = () => {
        setActiveStep((prevActiveStep) => prevActiveStep - 1);
    };

    const handleStepChange = (step) => {
        setActiveStep(step);
    };

  return (
    <Box sx={{ position: 'relative', height: '100%', width: '100%' }}>
      {images?.length > 1 ? (
        <>
        <AutoPlaySwipeableViews 
          style={{ overflow: "hidden", height: '100%' }} 
          width={'100%'} 
          axis={theme.direction === 'rtl' ? 'x-reverse' : 'x'} 
          index={activeStep} 
          onChangeIndex={handleStepChange} 
          enableMouseEvents 
        >
            {images.map((image, index) => (
              <Box key={index} sx={{ width: "100%", height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f8fafc' }}>
                  {Math.abs(activeStep - index) <= 2 ? (
                      <Box 
                          component="img" 
                          sx={{ 
                              width: '100%', 
                              height: '100%', 
                              objectFit: "cover",
                              transition: 'transform 0.5s ease'
                          }} 
                          src={image} 
                          alt={`Banner ${index + 1}`} 
                      />
                  ) : null}
              </Box>
            ))}
        </AutoPlaySwipeableViews>

        {/* Custom Dot Indicators */}
        <Stack 
          direction="row" 
          spacing={1} 
          sx={{ 
              position: 'absolute', 
              bottom: 20, 
              left: '50%', 
              transform: 'translateX(-50%)',
              zIndex: 10,
              bgcolor: 'rgba(255,255,255,0.3)',
              backdropFilter: 'blur(4px)',
              px: 1.5,
              py: 1,
              borderRadius: '20px'
          }}
        >
          {images.map((_, index) => (
            <Box
              key={index}
              onClick={() => handleStepChange(index)}
              sx={{
                width: activeStep === index ? 24 : 8,
                height: 8,
                borderRadius: 4,
                bgcolor: activeStep === index ? '#2EB29B' : 'rgba(255,255,255,0.6)',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: activeStep === index ? '0 0 10px rgba(46, 178, 155, 0.5)' : 'none'
              }}
            />
          ))}
        </Stack>
        </>
      ) : (
        images?.length === 1 && (
          <Box 
            component="img" 
            src={images[0]} 
            sx={{ width: '100%', height: '100%', objectFit: "cover" }} 
          />
        )
      )}
    </Box>
  )
}
