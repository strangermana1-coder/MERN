// Personality Assessment page component
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileAPI } from '../services/api';
import './PersonalityAssessment.css';

const PersonalityAssessment = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showReport, setShowReport] = useState(false);
  const [culturalFitReport, setCulturalFitReport] = useState(null);

  // Personality assessment questions
  const questions = [
    {
      id: 1,
      category: 'work_style',
      question: 'How do you prefer to work?',
      options: [
        { value: 'collaborative', label: 'I prefer working in teams and collaborating closely' },
        { value: 'independent', label: 'I prefer working independently with minimal supervision' },
        { value: 'mixed', label: 'I enjoy a mix of both collaborative and independent work' }
      ]
    },
    {
      id: 2,
      category: 'communication',
      question: 'What is your preferred communication style?',
      options: [
        { value: 'direct', label: 'Direct and straightforward communication' },
        { value: 'diplomatic', label: 'Diplomatic and considerate communication' },
        { value: 'flexible', label: 'I adapt my communication style based on the situation' }
      ]
    },
    {
      id: 3,
      category: 'decision_making',
      question: 'How do you approach decision-making?',
      options: [
        { value: 'analytical', label: 'I analyze data thoroughly before making decisions' },
        { value: 'intuitive', label: 'I trust my instincts and make quick decisions' },
        { value: 'balanced', label: 'I combine analysis with intuition' }
      ]
    },
    {
      id: 4,
      category: 'risk_taking',
      question: 'What is your attitude towards risk?',
      options: [
        { value: 'risk_averse', label: 'I prefer stability and predictable outcomes' },
        { value: 'risk_tolerant', label: 'I embrace calculated risks and innovation' },
        { value: 'moderate', label: 'I take risks when the potential rewards justify it' }
      ]
    },
    {
      id: 5,
      category: 'work_life',
      question: 'What is your ideal work-life balance?',
      options: [
        { value: 'work_focused', label: 'I am highly dedicated and work-oriented' },
        { value: 'balanced', label: 'I value a healthy balance between work and personal life' },
        { value: 'flexible', label: 'I prefer flexibility and autonomy in my schedule' }
      ]
    },
    {
      id: 6,
      category: 'innovation',
      question: 'How do you feel about change and innovation?',
      options: [
        { value: 'embrace_change', label: 'I love change and constantly seek innovation' },
        { value: 'prefer_stability', label: 'I prefer stability and gradual improvements' },
        { value: 'adaptable', label: 'I adapt to change when necessary but prefer stability' }
      ]
    },
    {
      id: 7,
      category: 'leadership',
      question: 'What is your leadership style?',
      options: [
        { value: 'leading', label: 'I prefer to lead and take initiative' },
        { value: 'supporting', label: 'I prefer supporting others and working behind the scenes' },
        { value: 'both', label: 'I can both lead and support depending on the situation' }
      ]
    },
    {
      id: 8,
      category: 'values',
      question: 'What motivates you most?',
      options: [
        { value: 'achievement', label: 'Achieving goals and recognition' },
        { value: 'growth', label: 'Personal growth and learning' },
        { value: 'purpose', label: 'Making a meaningful impact' }
      ]
    }
  ];

  const handleAnswer = (questionId, value) => {
    setAnswers({
      ...answers,
      [questionId]: value
    });
  };

  const handleNext = () => {
    if (answers[currentQuestion + 1]) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setError('Please select an answer before proceeding.');
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const calculateCulturalFit = (assessmentData) => {
    // Calculate cultural fit score based on assessment answers
    // This is a simplified algorithm - in production, this would be more sophisticated
    
    const traits = {
      work_style: assessmentData[1],
      communication: assessmentData[2],
      decision_making: assessmentData[3],
      risk_taking: assessmentData[4],
      work_life: assessmentData[5],
      innovation: assessmentData[6],
      leadership: assessmentData[7],
      values: assessmentData[8]
    };

    // Define ideal traits for different company cultures
    const cultureProfiles = {
      innovative_startup: {
        work_style: 'mixed',
        communication: 'direct',
        decision_making: 'intuitive',
        risk_taking: 'risk_tolerant',
        work_life: 'flexible',
        innovation: 'embrace_change',
        leadership: 'both',
        values: 'growth'
      },
      established_corporate: {
        work_style: 'collaborative',
        communication: 'diplomatic',
        decision_making: 'analytical',
        risk_taking: 'risk_averse',
        work_life: 'balanced',
        innovation: 'prefer_stability',
        leadership: 'supporting',
        values: 'achievement'
      },
      dynamic_tech: {
        work_style: 'collaborative',
        communication: 'direct',
        decision_making: 'balanced',
        risk_taking: 'moderate',
        work_life: 'flexible',
        innovation: 'embrace_change',
        leadership: 'both',
        values: 'growth'
      }
    };

    // Calculate match scores for each culture profile
    const scores = {};
    Object.keys(cultureProfiles).forEach(cultureType => {
      let matchCount = 0;
      const idealTraits = cultureProfiles[cultureType];
      
      Object.keys(traits).forEach(trait => {
        if (traits[trait] === idealTraits[trait]) {
          matchCount++;
        }
      });

      // Calculate percentage match
      const matchScore = Math.round((matchCount / Object.keys(traits).length) * 100);
      scores[cultureType] = matchScore;
    });

    return {
      traits,
      cultureFitScores: scores,
      overallScore: Math.round(Object.values(scores).reduce((a, b) => a + b, 0) / Object.keys(scores).length)
    };
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length !== questions.length) {
      setError('Please answer all questions before submitting.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Calculate cultural fit
      const culturalFitData = calculateCulturalFit(answers);
      
      // Prepare assessment data
      const assessmentData = {
        answers: answers,
        traits: culturalFitData.traits,
        cultureFitScores: culturalFitData.cultureFitScores,
        overallScore: culturalFitData.overallScore,
        completedAt: new Date().toISOString()
      };

      // Save assessment to profile with cultural fit score
      const updateData = {
        personalityAssessment: JSON.stringify(assessmentData)
      };
      await profileAPI.updateProfile(updateData);

      // Set cultural fit report
      setCulturalFitReport(culturalFitData);
      setShowReport(true);
      
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save assessment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = () => {
    navigate('/jobs');
  };

  if (showReport && culturalFitReport) {
    return (
      <div className="assessment-container">
        <div className="container">
          <div className="assessment-card card">
            <h2>🎉 Personality Assessment Complete!</h2>
            <p className="assessment-success">Your cultural fit assessment has been saved to your profile.</p>

            <div className="cultural-fit-report">
              <h3>Your Cultural Fit Report</h3>
              
              <div className="overall-score">
                <h4>Overall Cultural Fit Score</h4>
                <div className="score-circle">
                  <span className="score-value">{culturalFitReport.overallScore}%</span>
                </div>
                <p className="score-description">
                  Based on your responses, you have a {culturalFitReport.overallScore}% overall cultural fit score.
                </p>
              </div>

              <div className="culture-breakdown">
                <h4>Fit with Different Company Cultures</h4>
                <div className="culture-scores">
                  <div className="culture-item">
                    <span className="culture-name">Innovative Startup</span>
                    <div className="score-bar">
                      <div 
                        className="score-fill" 
                        style={{ width: `${culturalFitReport.cultureFitScores.innovative_startup}%` }}
                      ></div>
                    </div>
                    <span className="culture-score">{culturalFitReport.cultureFitScores.innovative_startup}%</span>
                  </div>
                  
                  <div className="culture-item">
                    <span className="culture-name">Established Corporate</span>
                    <div className="score-bar">
                      <div 
                        className="score-fill" 
                        style={{ width: `${culturalFitReport.cultureFitScores.established_corporate}%` }}
                      ></div>
                    </div>
                    <span className="culture-score">{culturalFitReport.cultureFitScores.established_corporate}%</span>
                  </div>
                  
                  <div className="culture-item">
                    <span className="culture-name">Dynamic Tech Company</span>
                    <div className="score-bar">
                      <div 
                        className="score-fill" 
                        style={{ width: `${culturalFitReport.cultureFitScores.dynamic_tech}%` }}
                      ></div>
                    </div>
                    <span className="culture-score">{culturalFitReport.cultureFitScores.dynamic_tech}%</span>
                  </div>
                </div>
              </div>

              <div className="traits-summary">
                <h4>Your Personality Traits</h4>
                <div className="traits-grid">
                  {Object.entries(culturalFitReport.traits).map(([trait, value]) => (
                    <div key={trait} className="trait-item">
                      <span className="trait-label">{trait.replace('_', ' ')}</span>
                      <span className="trait-value">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="assessment-actions">
                <button onClick={handleFinish} className="btn btn-primary btn-large">
                  Continue to Job Search
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="assessment-container">
      <div className="container">
        <div className="assessment-card card">
          <div className="assessment-header">
            <h2>Personality Assessment</h2>
            <p className="assessment-description">
              Help us understand your work style and preferences to match you with companies where you'll thrive.
            </p>
          </div>

          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
          <p className="progress-text">Question {currentQuestion + 1} of {questions.length}</p>

          {error && <div className="error-message">{error}</div>}

          <div className="question-section">
            <h3 className="question-text">{currentQ.question}</h3>
            
            <div className="options-list">
              {currentQ.options.map((option, index) => (
                <label 
                  key={index} 
                  className={`option-item ${answers[currentQ.id] === option.value ? 'selected' : ''}`}
                >
                  <input
                    type="radio"
                    name={`question-${currentQ.id}`}
                    value={option.value}
                    checked={answers[currentQ.id] === option.value}
                    onChange={() => handleAnswer(currentQ.id, option.value)}
                  />
                  <span className="option-label">{option.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="assessment-navigation">
            <button
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
              className="btn btn-secondary"
            >
              Previous
            </button>

            {currentQuestion < questions.length - 1 ? (
              <button
                onClick={handleNext}
                disabled={!answers[currentQ.id]}
                className="btn btn-primary"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!answers[currentQ.id] || loading}
                className="btn btn-primary"
              >
                {loading ? 'Submitting...' : 'Submit Assessment'}
              </button>
            )}
          </div>

          <p className="assessment-note">
            * This assessment is required to complete your profile and find the best job matches.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PersonalityAssessment;

